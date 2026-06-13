import db from "../config/db.js";

const servicePrefixes = {
  tour: "TOUR",
  hotel: "ROOM",
  vehicle: "CAR",
  product: "SHOP",
  flight: "FLT",
  visa: "VISA"
};

const randomCode = (length = 4) =>
  Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, length).padEnd(length, "0");

const todayCode = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
};

export const ensureOrderCodeSchema = async (connection = db) => {
  const [bookingCodeColumns] = await connection.query("SHOW COLUMNS FROM orders LIKE 'booking_code'");
  if (bookingCodeColumns.length === 0) {
    await connection.query(
      "ALTER TABLE orders ADD COLUMN booking_code VARCHAR(30) UNIQUE NULL AFTER payment_confirmed_at"
    );
  }

  const [confirmedAtColumns] = await connection.query("SHOW COLUMNS FROM orders LIKE 'confirmed_at'");
  if (confirmedAtColumns.length === 0) {
    await connection.query(
      "ALTER TABLE orders ADD COLUMN confirmed_at TIMESTAMP NULL AFTER booking_code"
    );
  }

  const [serviceCodeColumns] = await connection.query("SHOW COLUMNS FROM order_items LIKE 'service_code'");
  if (serviceCodeColumns.length === 0) {
    await connection.query(
      "ALTER TABLE order_items ADD COLUMN service_code VARCHAR(40) NULL AFTER product_stock"
    );
  }
};

export const createBookingCode = (orderId) =>
  `VE${todayCode()}-${String(orderId).padStart(4, "0")}-${randomCode(4)}`;

export const createServiceCode = (itemType, orderId, itemId) => {
  const prefix = servicePrefixes[itemType] || "VE";
  return `${prefix}-${String(orderId).padStart(4, "0")}-${String(itemId).padStart(3, "0")}-${randomCode(4)}`;
};

export const assignOrderCodes = async (orderId, connection = db) => {
  await ensureOrderCodeSchema(connection);

  const [orders] = await connection.query("SELECT id, booking_code FROM orders WHERE id = ?", [orderId]);
  if (orders.length === 0) return null;

  let bookingCode = orders[0].booking_code;
  if (!bookingCode) {
    bookingCode = createBookingCode(orderId);
    let updated = false;

    while (!updated) {
      try {
        await connection.query(
          "UPDATE orders SET booking_code = ?, confirmed_at = COALESCE(confirmed_at, CURRENT_TIMESTAMP) WHERE id = ?",
          [bookingCode, orderId]
        );
        updated = true;
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY") throw error;
        bookingCode = createBookingCode(orderId);
      }
    }
  } else {
    await connection.query(
      "UPDATE orders SET confirmed_at = COALESCE(confirmed_at, CURRENT_TIMESTAMP) WHERE id = ?",
      [orderId]
    );
  }

  const [items] = await connection.query(
    "SELECT id, item_type, service_code FROM order_items WHERE order_id = ? ORDER BY id ASC",
    [orderId]
  );

  for (const item of items) {
    if (!item.service_code) {
      await connection.query(
        "UPDATE order_items SET service_code = ? WHERE id = ?",
        [createServiceCode(item.item_type, orderId, item.id), item.id]
      );
    }
  }

  return bookingCode;
};
