import db from "../config/db.js";

const validItemTypes = ["tour", "hotel", "flight", "visa", "vehicle", "product"];

const getNightCount = (checkInDate, checkOutDate) => {
  const checkIn = new Date(`${checkInDate}T00:00:00Z`);
  const checkOut = new Date(`${checkOutDate}T00:00:00Z`);
  const diffDays = Math.round((checkOut - checkIn) / (24 * 60 * 60 * 1000));

  return Number.isFinite(diffDays) ? diffDays : 0;
};

export const getCart = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM cart_items WHERE user_id = ? ORDER BY created_at DESC", [
      req.user.id
    ]);

    res.json({
      success: true,
      message: "Lấy giỏ hàng thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy giỏ hàng"
    });
  }
};

export const addToCart = async (req, res) => {
  try {
    const {
      item_type,
      item_id,
      title,
      price,
      quantity = 1,
      image,
      departure_date,
      adults,
      children,
      pickup_point,
      note,
      check_in_date,
      check_out_date,
      rooms,
      guests,
      vehicle_pickup_point,
      dropoff_point,
      rental_date,
      rental_days,
      vehicle_type_detail,
      product_stock
    } = req.body;

    if (!item_type || !item_id || !title || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đủ thông tin sản phẩm"
      });
    }

    if (!validItemTypes.includes(item_type)) {
      return res.status(400).json({
        success: false,
        message: "Loại sản phẩm không hợp lệ"
      });
    }

    const itemAdults = item_type === "tour" ? Number(adults || 1) : null;
    const itemChildren = item_type === "tour" ? Number(children || 0) : null;
    const hotelRooms = item_type === "hotel" ? Number(rooms || 1) : null;
    const hotelGuests = item_type === "hotel" ? Number(guests || 1) : null;
    const hotelNights = item_type === "hotel" ? getNightCount(check_in_date, check_out_date) : null;
    const vehicleRentalDays = item_type === "vehicle" ? Number(rental_days || quantity || 1) : null;
    const itemProductStock = item_type === "product" ? Number(product_stock || 0) : null;
    const itemQuantity = item_type === "tour"
      ? itemAdults + itemChildren
      : item_type === "hotel"
        ? hotelRooms * hotelNights
        : item_type === "vehicle"
          ? vehicleRentalDays
          : Number(quantity);

    if (item_type === "tour" && !departure_date) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng chọn ngày khởi hành"
      });
    }

    if (item_type === "tour" && (!Number.isInteger(itemAdults) || itemAdults < 1 || !Number.isInteger(itemChildren) || itemChildren < 0)) {
      return res.status(400).json({
        success: false,
        message: "Số người lớn/trẻ em không hợp lệ"
      });
    }

    if (item_type === "hotel" && (!check_in_date || !check_out_date)) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng chọn ngày nhận phòng và ngày trả phòng"
      });
    }

    if (item_type === "hotel" && (!Number.isInteger(hotelRooms) || hotelRooms < 1 || !Number.isInteger(hotelGuests) || hotelGuests < 1 || hotelNights < 1)) {
      return res.status(400).json({
        success: false,
        message: "Thông tin đặt khách sạn không hợp lệ"
      });
    }

    if (item_type === "vehicle" && (!vehicle_pickup_point || !dropoff_point || !rental_date)) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập điểm đón, điểm trả và ngày thuê xe"
      });
    }

    if (item_type === "vehicle" && (!Number.isInteger(vehicleRentalDays) || vehicleRentalDays < 1)) {
      return res.status(400).json({
        success: false,
        message: "Số ngày thuê xe không hợp lệ"
      });
    }

    if (item_type === "product" && (!Number.isInteger(itemProductStock) || itemProductStock < 0)) {
      return res.status(400).json({
        success: false,
        message: "Tồn kho sản phẩm không hợp lệ"
      });
    }

    if (!Number.isInteger(itemQuantity) || itemQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Số lượng phải lớn hơn hoặc bằng 1"
      });
    }

    if (item_type === "tour") {
      const [tourRows] = await db.query("SELECT id, available_slots FROM tours WHERE id = ?", [item_id]);

      if (tourRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy tour"
        });
      }

      if (Number(tourRows[0].available_slots || 0) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Tour đã hết chỗ"
        });
      }
    }

    let existing = [];

    if (item_type === "tour") {
      [existing] = await db.query(
          `SELECT * FROM cart_items
           WHERE user_id = ?
             AND item_type = ?
             AND item_id = ?
             AND departure_date <=> ?
             AND pickup_point <=> ?
             AND item_note <=> ?`,
          [req.user.id, item_type, item_id, departure_date, pickup_point || null, note || null]
        );
    } else if (item_type === "hotel") {
      [existing] = await db.query(
          `SELECT * FROM cart_items
           WHERE user_id = ?
             AND item_type = ?
             AND item_id = ?
             AND check_in_date = ?
             AND check_out_date = ?`,
          [req.user.id, item_type, item_id, check_in_date, check_out_date]
        );
    } else if (item_type === "vehicle") {
      [existing] = await db.query(
          `SELECT * FROM cart_items
           WHERE user_id = ?
             AND item_type = ?
             AND item_id = ?
             AND rental_date = ?
             AND vehicle_pickup_point = ?
             AND dropoff_point = ?`,
          [req.user.id, item_type, item_id, rental_date, vehicle_pickup_point, dropoff_point]
        );
    } else {
      [existing] = await db.query(
          "SELECT * FROM cart_items WHERE user_id = ? AND item_type = ? AND item_id = ?",
          [req.user.id, item_type, item_id]
        );
    }

    if (existing.length > 0) {
      const newQuantity = existing[0].quantity + itemQuantity;
      const newAdults = item_type === "tour" ? Number(existing[0].adults || 0) + itemAdults : null;
      const newChildren = item_type === "tour" ? Number(existing[0].children || 0) + itemChildren : null;
      const newRooms = item_type === "hotel" ? Number(existing[0].rooms || 0) + hotelRooms : null;
      const newGuests = item_type === "hotel" ? Number(existing[0].guests || 0) + hotelGuests : null;
      const newRentalDays = item_type === "vehicle" ? Number(existing[0].rental_days || 0) + vehicleRentalDays : null;

      if (item_type === "tour") {
        await db.query(
          "UPDATE cart_items SET quantity = ?, adults = ?, children = ? WHERE id = ? AND user_id = ?",
          [newQuantity, newAdults, newChildren, existing[0].id, req.user.id]
        );
      } else if (item_type === "hotel") {
        await db.query(
          "UPDATE cart_items SET quantity = ?, rooms = ?, guests = ? WHERE id = ? AND user_id = ?",
          [newQuantity, newRooms, newGuests, existing[0].id, req.user.id]
        );
      } else if (item_type === "vehicle") {
        await db.query(
          "UPDATE cart_items SET quantity = ?, rental_days = ? WHERE id = ? AND user_id = ?",
          [newQuantity, newRentalDays, existing[0].id, req.user.id]
        );
      } else {
        await db.query("UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?", [
          newQuantity,
          existing[0].id,
          req.user.id
        ]);
      }
    } else {
      await db.query(
        `INSERT INTO cart_items
         (user_id, item_type, item_id, title, price, quantity, image,
          departure_date, adults, children, pickup_point, item_note,
          check_in_date, check_out_date, rooms, guests, nights,
          vehicle_pickup_point, dropoff_point, rental_date, rental_days, vehicle_type_detail,
          product_stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          item_type,
          item_id,
          title,
          price,
          itemQuantity,
          image || null,
          item_type === "tour" ? departure_date : null,
          item_type === "tour" ? itemAdults : null,
          item_type === "tour" ? itemChildren : null,
          item_type === "tour" ? pickup_point || null : null,
          item_type === "tour" ? note || null : null,
          item_type === "hotel" ? check_in_date : null,
          item_type === "hotel" ? check_out_date : null,
          item_type === "hotel" ? hotelRooms : null,
          item_type === "hotel" ? hotelGuests : null,
          item_type === "hotel" ? hotelNights : null,
          item_type === "vehicle" ? vehicle_pickup_point : null,
          item_type === "vehicle" ? dropoff_point : null,
          item_type === "vehicle" ? rental_date : null,
          item_type === "vehicle" ? vehicleRentalDays : null,
          item_type === "vehicle" ? vehicle_type_detail || title : null,
          item_type === "product" ? itemProductStock : null
        ]
      );
    }

    const [rows] = await db.query("SELECT * FROM cart_items WHERE user_id = ? ORDER BY created_at DESC", [
      req.user.id
    ]);

    res.status(201).json({
      success: true,
      message: "Thêm vào giỏ hàng thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi thêm vào giỏ hàng"
    });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Số lượng phải lớn hơn hoặc bằng 1"
      });
    }

    const [items] = await db.query("SELECT * FROM cart_items WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy sản phẩm trong giỏ hàng"
      });
    }

    if (items[0].item_type === "product" && items[0].product_stock !== null && quantity > Number(items[0].product_stock)) {
      return res.status(400).json({
        success: false,
        message: "Số lượng vượt quá tồn kho"
      });
    }

    const [result] = await db.query("UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?", [
      quantity,
      req.params.id,
      req.user.id
    ]);

    const [rows] = await db.query("SELECT * FROM cart_items WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);

    res.json({
      success: true,
      message: "Cập nhật giỏ hàng thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật giỏ hàng"
    });
  }
};

export const deleteCartItem = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM cart_items WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy sản phẩm trong giỏ hàng"
      });
    }

    res.json({
      success: true,
      message: "Xóa sản phẩm khỏi giỏ hàng thành công",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa sản phẩm khỏi giỏ hàng"
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    await db.query("DELETE FROM cart_items WHERE user_id = ?", [req.user.id]);

    res.json({
      success: true,
      message: "Xóa toàn bộ giỏ hàng thành công",
      data: []
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa giỏ hàng"
    });
  }
};
