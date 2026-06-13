import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";

const publicUserFields = "id, full_name, email, phone, role, avatar, address, created_at";

const createToken = (user) =>
  jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET || "vietexplore_secret_key",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

export const register = async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu"
      });
    }

    const [existingUsers] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email đã được sử dụng"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (full_name, email, phone, password) VALUES (?, ?, ?, ?)",
      [full_name, email, phone || null, hashedPassword]
    );

    const [users] = await db.query(`SELECT ${publicUserFields} FROM users WHERE id = ?`, [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      data: users[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đăng ký"
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập email và mật khẩu"
      });
    }

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Email hoặc mật khẩu không đúng"
      });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Email hoặc mật khẩu không đúng"
      });
    }

    const token = createToken(user);
    try {
      await db.query("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?", [user.id]);
    } catch (error) {
      console.warn("Skip last_login_at update. Please add last_login_at column to users table.");
    }

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      data: {
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          address: user.address
        },
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đăng nhập"
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const [users] = await db.query(`SELECT ${publicUserFields} FROM users WHERE id = ?`, [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }

    res.json({
      success: true,
      message: "Lấy thông tin người dùng thành công",
      data: users[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thông tin người dùng"
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, address, avatar } = req.body;

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập họ tên"
      });
    }

    await db.query(
      "UPDATE users SET full_name = ?, phone = ?, address = ?, avatar = ? WHERE id = ?",
      [full_name.trim(), phone || null, address || null, avatar || null, req.user.id]
    );

    const [users] = await db.query(`SELECT ${publicUserFields} FROM users WHERE id = ?`, [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }

    res.json({
      success: true,
      message: "Cập nhật thông tin cá nhân thành công",
      data: users[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật thông tin cá nhân"
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới"
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự"
      });
    }

    const [users] = await db.query("SELECT id, password FROM users WHERE id = ?", [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng"
      });
    }

    const isMatch = await bcrypt.compare(current_password, users[0].password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu hiện tại không đúng"
      });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, req.user.id]);

    res.json({
      success: true,
      message: "Đổi mật khẩu thành công",
      data: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đổi mật khẩu"
    });
  }
};
