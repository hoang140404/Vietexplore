import db from "../config/db.js";

import { ensureOrderCodeSchema } from "../utils/orderCodeUtils.js";

const ensureOrderPaymentSchema = async (connection = db) => {
  const [statusColumns] = await connection.query("SHOW COLUMNS FROM orders LIKE 'status'");
  const statusType = statusColumns[0]?.Type || "";

  if (!statusType.includes("awaiting_payment")) {
    await connection.query(
      "ALTER TABLE orders MODIFY status ENUM('pending','awaiting_payment','paid','confirmed','cancelled','completed') DEFAULT 'pending'"
    );
  }

  const [paymentMethodColumns] = await connection.query("SHOW COLUMNS FROM orders LIKE 'payment_method'");
  if (paymentMethodColumns.length === 0) {
    await connection.query(
      "ALTER TABLE orders ADD COLUMN payment_method ENUM('cash','bank_transfer') DEFAULT 'cash' AFTER status"
    );
  }

  const [paymentConfirmedColumns] = await connection.query("SHOW COLUMNS FROM orders LIKE 'payment_confirmed_at'");
  if (paymentConfirmedColumns.length === 0) {
    await connection.query(
      "ALTER TABLE orders ADD COLUMN payment_confirmed_at TIMESTAMP NULL AFTER payment_method"
    );
  }

  await ensureOrderCodeSchema(connection);
};

export const createOrder = async (req, res) => {
  let connection;

  try {
    connection = await db.getConnection();
    await ensureOrderPaymentSchema(connection);
    const { customer_name, customer_phone, customer_email, note, payment_method } = req.body;
    const normalizedPaymentMethod = payment_method === "bank_transfer" ? "bank_transfer" : "cash";
    const initialStatus = normalizedPaymentMethod === "bank_transfer" ? "awaiting_payment" : "pending";

    await connection.beginTransaction();

    const [cartItems] = await connection.query("SELECT * FROM cart_items WHERE user_id = ?", [req.user.id]);
    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "Giỏ hàng đang trống"
      });
    }

    const tourItemCounts = cartItems
      .filter((item) => item.item_type === "tour")
      .reduce((map, item) => {
        map[item.item_id] = (map[item.item_id] || 0) + 1;
        return map;
      }, {});
    const tourIds = Object.keys(tourItemCounts);

    if (tourIds.length > 0) {
      const [tourRows] = await connection.query(
        "SELECT id, title, available_slots FROM tours WHERE id IN (?) FOR UPDATE",
        [tourIds]
      );
      const toursById = tourRows.reduce((map, tour) => {
        map[tour.id] = tour;
        return map;
      }, {});

      for (const tourId of tourIds) {
        const tour = toursById[tourId];
        const requiredSlots = tourItemCounts[tourId];

        if (!tour) {
          await connection.rollback();
          return res.status(404).json({
            success: false,
            message: "Không tìm thấy tour trong giỏ hàng"
          });
        }

        if (Number(tour.available_slots || 0) < requiredSlots) {
          await connection.rollback();
          return res.status(400).json({
            success: false,
            message: `Tour "${tour.title}" đã hết chỗ`
          });
        }
      }

      for (const tourId of tourIds) {
        await connection.query(
          "UPDATE tours SET available_slots = available_slots - ? WHERE id = ?",
          [tourItemCounts[tourId], tourId]
        );
      }
    }

    const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

    const [orderResult] = await connection.query(
      `INSERT INTO orders
       (user_id, total_amount, status, payment_method, customer_name, customer_phone, customer_email, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        totalAmount,
        initialStatus,
        normalizedPaymentMethod,
        customer_name || null,
        customer_phone || null,
        customer_email || null,
        note || null
      ]
    );

    const orderId = orderResult.insertId;
    const orderItemValues = cartItems.map((item) => [
      orderId,
      item.item_type,
      item.item_id,
      item.title,
      item.price,
      item.quantity,
      item.departure_date,
      item.adults,
      item.children,
      item.pickup_point,
      item.item_note,
      item.check_in_date,
      item.check_out_date,
      item.rooms,
      item.guests,
      item.nights,
      item.vehicle_pickup_point,
      item.dropoff_point,
      item.rental_date,
      item.rental_days,
      item.vehicle_type_detail,
      item.product_stock
    ]);

    await connection.query(
      `INSERT INTO order_items
       (order_id, item_type, item_id, title, price, quantity,
        departure_date, adults, children, pickup_point, item_note,
        check_in_date, check_out_date, rooms, guests, nights,
        vehicle_pickup_point, dropoff_point, rental_date, rental_days, vehicle_type_detail,
        product_stock)
       VALUES ?`,
      [orderItemValues]
    );

    await connection.query("DELETE FROM cart_items WHERE user_id = ?", [req.user.id]);
    await connection.commit();

    const [orders] = await db.query("SELECT * FROM orders WHERE id = ?", [orderId]);
    const [items] = await db.query("SELECT * FROM order_items WHERE order_id = ?", [orderId]);

    res.status(201).json({
      success: true,
      message: "Đặt hàng thành công",
      data: {
        ...orders[0],
        items
      }
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    console.error("Create order error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tạo đơn hàng"
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

export const confirmBankTransfer = async (req, res) => {
  try {
    await ensureOrderPaymentSchema();

    const [orders] = await db.query(
      "SELECT * FROM orders WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn hàng"
      });
    }

    const order = orders[0];

    if (order.payment_method !== "bank_transfer") {
      return res.status(400).json({
        success: false,
        message: "Đơn hàng này không dùng phương thức chuyển khoản"
      });
    }

    if (order.status !== "awaiting_payment") {
      return res.status(400).json({
        success: false,
        message: "Đơn hàng không còn ở trạng thái chờ thanh toán"
      });
    }

    await db.query(
      "UPDATE orders SET status = 'pending', payment_confirmed_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    const [updatedOrders] = await db.query("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    const [items] = await db.query("SELECT * FROM order_items WHERE order_id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Đã ghi nhận thông tin chuyển khoản. Đơn hàng đang chờ admin xác nhận",
      data: {
        ...updatedOrders[0],
        items
      }
    });
  } catch (error) {
    console.error("Confirm bank transfer error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xác nhận chuyển khoản"
    });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    await ensureOrderCodeSchema();

    const [orders] = await db.query("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]);

    if (orders.length === 0) {
      return res.json({
        success: true,
        message: "Lấy danh sách đơn hàng thành công",
        data: []
      });
    }

    const orderIds = orders.map((order) => order.id);
    const [items] = await db.query("SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id ASC", [orderIds]);
    const itemsByOrder = items.reduce((map, item) => {
      if (!map[item.order_id]) map[item.order_id] = [];
      map[item.order_id].push(item);
      return map;
    }, {});

    const data = orders.map((order) => ({
      ...order,
      items: itemsByOrder[order.id] || []
    }));

    res.json({
      success: true,
      message: "Lấy danh sách đơn hàng thành công",
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách đơn hàng"
    });
  }
};
