import bcrypt from "bcryptjs";
import db from "../config/db.js";
import { assignOrderCodes, ensureOrderCodeSchema } from "../utils/orderCodeUtils.js";

const createSlug = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const orderStatuses = ["pending", "awaiting_payment", "paid", "confirmed", "cancelled", "completed"];

export const uploadAdminImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Vui long chon file anh"
      });
    }

    const imageUrl = `/uploads/${req.params.type}/${req.file.filename}`;

    res.status(201).json({
      success: true,
      message: "Upload anh thanh cong",
      data: {
        url: imageUrl
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi upload anh"
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const [
      [tourRows],
      [hotelRows],
      [vehicleRows],
      [productRows],
      [newsRows],
      [orderRows],
      [feedbackRows],
      [userRows],
      [revenueRows],
      [recentOrders],
      [orderStatusRows],
      [revenueBreakdownRows],
      [lowStockRows]
    ] = await Promise.all([
      db.query("SELECT COUNT(*) AS total FROM tours"),
      db.query("SELECT COUNT(*) AS total FROM hotels"),
      db.query("SELECT COUNT(*) AS total FROM vehicles"),
      db.query("SELECT COUNT(*) AS total FROM products"),
      db.query("SELECT COUNT(*) AS total FROM news"),
      db.query("SELECT COUNT(*) AS total FROM orders"),
      db.query("SELECT COUNT(*) AS total FROM feedbacks WHERE status = 'pending'"),
      db.query("SELECT COUNT(*) AS total FROM users WHERE role = 'user'"),
      db.query("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status IN ('paid', 'completed')"),
      db.query(
        `SELECT id, customer_name, customer_phone, customer_email, total_amount, status, created_at
         FROM orders
         ORDER BY created_at DESC
         LIMIT 5`
      ),
      db.query(
        `SELECT status, COUNT(*) AS total
         FROM orders
         WHERE status IN ('pending','awaiting_payment','paid','cancelled','completed')
         GROUP BY status`
      ),
      db.query(
        `SELECT status, COUNT(*) AS order_count, COALESCE(SUM(total_amount), 0) AS revenue
         FROM orders
         WHERE status IN ('paid','completed')
         GROUP BY status`
      ),
      db.query("SELECT COUNT(*) AS total FROM products WHERE stock <= 5")
    ]);

    const orderStatusCounts = {
      pending: 0,
      awaiting_payment: 0,
      paid: 0,
      cancelled: 0,
      completed: 0
    };

    orderStatusRows.forEach((row) => {
      orderStatusCounts[row.status] = row.total;
    });

    const revenueBreakdown = {
      paid: 0,
      completed: 0,
      paidOrders: 0,
      completedOrders: 0,
      revenueOrders: 0,
      averageOrderValue: 0
    };

    revenueBreakdownRows.forEach((row) => {
      const revenue = Number(row.revenue || 0);
      const orderCount = Number(row.order_count || 0);

      if (row.status === "paid") {
        revenueBreakdown.paid = revenue;
        revenueBreakdown.paidOrders = orderCount;
      }

      if (row.status === "completed") {
        revenueBreakdown.completed = revenue;
        revenueBreakdown.completedOrders = orderCount;
      }
    });

    revenueBreakdown.revenueOrders = revenueBreakdown.paidOrders + revenueBreakdown.completedOrders;
    revenueBreakdown.averageOrderValue = revenueBreakdown.revenueOrders > 0
      ? Math.round(Number(revenueRows[0].total || 0) / revenueBreakdown.revenueOrders)
      : 0;

    res.json({
      success: true,
      message: "Lấy thống kê admin thành công",
      data: {
        totals: {
          tours: tourRows[0].total,
          hotels: hotelRows[0].total,
          vehicles: vehicleRows[0].total,
          products: productRows[0].total,
          news: newsRows[0].total,
          orders: orderRows[0].total,
          feedbacks: feedbackRows[0].total,
          users: userRows[0].total,
          revenue: Number(revenueRows[0].total || 0),
          orderStatusCounts,
          revenueBreakdown,
          lowStockProducts: lowStockRows[0].total
        },
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thống kê admin"
    });
  }
};

export const getAdminHotels = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM hotels ORDER BY id DESC");

    res.json({
      success: true,
      message: "Lay danh sach khach san thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach khach san"
    });
  }
};

export const createAdminHotel = async (req, res) => {
  try {
    const { name, slug, city, address, price_per_night, star = 3, image, description, amenities, rating = 5 } = req.body;

    if (!name || price_per_night === undefined) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap ten khach san va gia moi dem"
      });
    }

    const finalSlug = slug?.trim() || createSlug(name);
    const [existing] = await db.query("SELECT id FROM hotels WHERE slug = ?", [finalSlug]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug khach san da ton tai"
      });
    }

    const [result] = await db.query(
      `INSERT INTO hotels
       (name, slug, city, address, price_per_night, star, image, description, amenities, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        finalSlug,
        city || null,
        address || null,
        Number(price_per_night),
        Number(star) || 3,
        image || null,
        description || null,
        amenities || null,
        Number(rating) || 5
      ]
    );

    const [rows] = await db.query("SELECT * FROM hotels WHERE id = ?", [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Them khach san thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi them khach san"
    });
  }
};

export const updateAdminHotel = async (req, res) => {
  try {
    const [currentRows] = await db.query("SELECT * FROM hotels WHERE id = ?", [req.params.id]);
    if (currentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay khach san"
      });
    }

    const current = currentRows[0];
    const payload = req.body;
    const finalName = payload.name ?? current.name;
    const finalSlug = payload.slug?.trim() || current.slug || createSlug(finalName);

    const [existing] = await db.query("SELECT id FROM hotels WHERE slug = ? AND id <> ?", [finalSlug, req.params.id]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug khach san da ton tai"
      });
    }

    await db.query(
      `UPDATE hotels SET
        name = ?, slug = ?, city = ?, address = ?, price_per_night = ?, star = ?,
        image = ?, description = ?, amenities = ?, rating = ?
       WHERE id = ?`,
      [
        finalName,
        finalSlug,
        payload.city ?? current.city,
        payload.address ?? current.address,
        payload.price_per_night !== undefined ? Number(payload.price_per_night) : current.price_per_night,
        payload.star !== undefined ? Number(payload.star) : current.star,
        payload.image ?? current.image,
        payload.description ?? current.description,
        payload.amenities ?? current.amenities,
        payload.rating !== undefined ? Number(payload.rating) : current.rating,
        req.params.id
      ]
    );

    const [rows] = await db.query("SELECT * FROM hotels WHERE id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Cap nhat khach san thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi cap nhat khach san"
    });
  }
};

export const deleteAdminHotel = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM hotels WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay khach san"
      });
    }

    res.json({
      success: true,
      message: "Xoa khach san thanh cong",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi xoa khach san"
    });
  }
};

export const getAdminVehicles = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM vehicles ORDER BY id DESC");

    res.json({
      success: true,
      message: "Lay danh sach xe thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach xe"
    });
  }
};

export const createAdminVehicle = async (req, res) => {
  try {
    const { vehicle_type, seats, price_per_day, description, image } = req.body;

    if (!vehicle_type || seats === undefined || price_per_day === undefined) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap loai xe, so cho va gia thue"
      });
    }

    const [result] = await db.query(
      `INSERT INTO vehicles (vehicle_type, seats, price_per_day, description, image)
       VALUES (?, ?, ?, ?, ?)`,
      [vehicle_type, Number(seats), Number(price_per_day), description || null, image || null]
    );
    const [rows] = await db.query("SELECT * FROM vehicles WHERE id = ?", [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Them xe thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi them xe"
    });
  }
};

export const updateAdminVehicle = async (req, res) => {
  try {
    const [currentRows] = await db.query("SELECT * FROM vehicles WHERE id = ?", [req.params.id]);
    if (currentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay xe"
      });
    }

    const current = currentRows[0];
    const payload = req.body;

    await db.query(
      `UPDATE vehicles SET vehicle_type = ?, seats = ?, price_per_day = ?, description = ?, image = ?
       WHERE id = ?`,
      [
        payload.vehicle_type ?? current.vehicle_type,
        payload.seats !== undefined ? Number(payload.seats) : current.seats,
        payload.price_per_day !== undefined ? Number(payload.price_per_day) : current.price_per_day,
        payload.description ?? current.description,
        payload.image ?? current.image,
        req.params.id
      ]
    );

    const [rows] = await db.query("SELECT * FROM vehicles WHERE id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Cap nhat xe thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi cap nhat xe"
    });
  }
};

export const deleteAdminVehicle = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM vehicles WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay xe"
      });
    }

    res.json({
      success: true,
      message: "Xoa xe thanh cong",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi xoa xe"
    });
  }
};

export const getAdminProducts = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products ORDER BY id DESC");

    res.json({
      success: true,
      message: "Lay danh sach san pham thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach san pham"
    });
  }
};

export const createAdminProduct = async (req, res) => {
  try {
    const { name, slug, category, price, image, description, stock = 0 } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap ten san pham va gia"
      });
    }

    const finalSlug = slug?.trim() || createSlug(name);
    const [existing] = await db.query("SELECT id FROM products WHERE slug = ?", [finalSlug]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug san pham da ton tai"
      });
    }

    const [result] = await db.query(
      `INSERT INTO products (name, slug, category, price, image, description, stock)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, finalSlug, category || null, Number(price), image || null, description || null, Number(stock) || 0]
    );
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Them san pham thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi them san pham"
    });
  }
};

export const updateAdminProduct = async (req, res) => {
  try {
    const [currentRows] = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    if (currentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay san pham"
      });
    }

    const current = currentRows[0];
    const payload = req.body;
    const finalName = payload.name ?? current.name;
    const finalSlug = payload.slug?.trim() || current.slug || createSlug(finalName);

    const [existing] = await db.query("SELECT id FROM products WHERE slug = ? AND id <> ?", [finalSlug, req.params.id]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug san pham da ton tai"
      });
    }

    await db.query(
      `UPDATE products SET name = ?, slug = ?, category = ?, price = ?, image = ?, description = ?, stock = ?
       WHERE id = ?`,
      [
        finalName,
        finalSlug,
        payload.category ?? current.category,
        payload.price !== undefined ? Number(payload.price) : current.price,
        payload.image ?? current.image,
        payload.description ?? current.description,
        payload.stock !== undefined ? Number(payload.stock) : current.stock,
        req.params.id
      ]
    );

    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Cap nhat san pham thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi cap nhat san pham"
    });
  }
};

export const deleteAdminProduct = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM products WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay san pham"
      });
    }

    res.json({
      success: true,
      message: "Xoa san pham thanh cong",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi xoa san pham"
    });
  }
};

export const getAdminNews = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM news ORDER BY created_at DESC, id DESC");

    res.json({
      success: true,
      message: "Lay danh sach tin tuc thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach tin tuc"
    });
  }
};

export const createAdminNews = async (req, res) => {
  try {
    const { title, slug, category, image, summary, content } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Vui long nhap tieu de tin tuc"
      });
    }

    const finalSlug = slug?.trim() || createSlug(title);
    const [existing] = await db.query("SELECT id FROM news WHERE slug = ?", [finalSlug]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug tin tuc da ton tai"
      });
    }

    const [result] = await db.query(
      `INSERT INTO news (title, slug, category, image, summary, content)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, finalSlug, category || null, image || null, summary || null, content || null]
    );
    const [rows] = await db.query("SELECT * FROM news WHERE id = ?", [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Them tin tuc thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi them tin tuc"
    });
  }
};

export const updateAdminNews = async (req, res) => {
  try {
    const [currentRows] = await db.query("SELECT * FROM news WHERE id = ?", [req.params.id]);
    if (currentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay tin tuc"
      });
    }

    const current = currentRows[0];
    const payload = req.body;
    const finalTitle = payload.title ?? current.title;
    const finalSlug = payload.slug?.trim() || current.slug || createSlug(finalTitle);

    const [existing] = await db.query("SELECT id FROM news WHERE slug = ? AND id <> ?", [finalSlug, req.params.id]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug tin tuc da ton tai"
      });
    }

    await db.query(
      `UPDATE news SET title = ?, slug = ?, category = ?, image = ?, summary = ?, content = ?
       WHERE id = ?`,
      [
        finalTitle,
        finalSlug,
        payload.category ?? current.category,
        payload.image ?? current.image,
        payload.summary ?? current.summary,
        payload.content ?? current.content,
        req.params.id
      ]
    );

    const [rows] = await db.query("SELECT * FROM news WHERE id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Cap nhat tin tuc thanh cong",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi cap nhat tin tuc"
    });
  }
};

export const deleteAdminNews = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM news WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay tin tuc"
      });
    }

    res.json({
      success: true,
      message: "Xoa tin tuc thanh cong",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi xoa tin tuc"
    });
  }
};

export const getAdminOrders = async (req, res) => {
  try {
    await ensureOrderCodeSchema();

    const [rows] = await db.query(
      `SELECT o.*, u.full_name AS user_full_name, u.email AS user_email
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );

    res.json({
      success: true,
      message: "Lay danh sach don hang thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach don hang"
    });
  }
};

export const getAdminOrderById = async (req, res) => {
  try {
    await ensureOrderCodeSchema();

    const [orders] = await db.query(
      `SELECT o.*, u.full_name AS user_full_name, u.email AS user_email
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       WHERE o.id = ?`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay don hang"
      });
    }

    const [items] = await db.query("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC", [req.params.id]);

    res.json({
      success: true,
      message: "Lay chi tiet don hang thanh cong",
      data: {
        ...orders[0],
        items
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay chi tiet don hang"
    });
  }
};

export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!orderStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Trang thai don hang khong hop le"
      });
    }

    await ensureOrderCodeSchema();

    const [result] = await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay don hang"
      });
    }

    if (status === "paid" || status === "confirmed") {
      await assignOrderCodes(req.params.id);
    }

    const [rows] = await db.query("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    const [items] = await db.query("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC", [req.params.id]);

    res.json({
      success: true,
      message: "Cap nhat trang thai don hang thanh cong",
      data: {
        ...rows[0],
        items
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi cap nhat trang thai don hang"
    });
  }
};

export const getAdminUsers = async (req, res) => {
  try {
    const [lastLoginColumns] = await db.query("SHOW COLUMNS FROM users LIKE 'last_login_at'");
    const lastLoginSelect = lastLoginColumns.length > 0 ? "last_login_at," : "NULL AS last_login_at,";
    const [rows] = await db.query(
      `SELECT id, full_name, email, phone, role, avatar, address, ${lastLoginSelect} created_at, updated_at
       FROM users
       ORDER BY role = 'admin' DESC, full_name = 'Quản trị VietExplore' DESC, created_at DESC`
    );

    res.json({
      success: true,
      message: "Lay danh sach nguoi dung thanh cong",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi lay danh sach nguoi dung"
    });
  }
};

export const resetAdminUserPassword = async (req, res) => {
  try {
    const { password } = req.body;
    const userId = Number(req.params.id);

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự"
      });
    }

    const [users] = await db.query("SELECT id, email, role FROM users WHERE id = ?", [userId]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }

    if (users[0].role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Không đặt lại mật khẩu tài khoản admin tại đây"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, userId]);

    res.json({
      success: true,
      message: "Đặt lại mật khẩu người dùng thành công",
      data: {
        id: users[0].id,
        email: users[0].email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đặt lại mật khẩu người dùng"
    });
  }
};

export const deleteAdminUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const [users] = await db.query("SELECT id, email, role FROM users WHERE id = ?", [userId]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Khong tim thay nguoi dung"
      });
    }

    if (users[0].role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Khong the xoa tai khoan admin"
      });
    }

    await db.query("DELETE FROM users WHERE id = ?", [userId]);

    res.json({
      success: true,
      message: "Xoa tai khoan nguoi dung thanh cong",
      data: {
        id: users[0].id,
        email: users[0].email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Loi server khi xoa tai khoan nguoi dung"
    });
  }
};
