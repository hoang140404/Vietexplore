import db from "../config/db.js";

export const ensureFeedbackModerationSchema = async () => {
  const [statusColumns] = await db.query("SHOW COLUMNS FROM feedbacks LIKE 'status'");
  if (statusColumns.length === 0) {
    await db.query(
      "ALTER TABLE feedbacks ADD COLUMN status ENUM('pending','approved','rejected') DEFAULT 'pending' AFTER content"
    );
  }

  const [reviewedAtColumns] = await db.query("SHOW COLUMNS FROM feedbacks LIKE 'reviewed_at'");
  if (reviewedAtColumns.length === 0) {
    await db.query("ALTER TABLE feedbacks ADD COLUMN reviewed_at TIMESTAMP NULL AFTER status");
  }
};

export const createFeedback = async (req, res) => {
  try {
    await ensureFeedbackModerationSchema();

    const { full_name, email_or_phone, feedback_type, rating = 5, content } = req.body;
    const numericRating = Number(rating);

    if (!full_name || !email_or_phone || !content) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập họ tên, email/số điện thoại và nội dung"
      });
    }

    if (content.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Nội dung góp ý tối thiểu 10 ký tự"
      });
    }

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Đánh giá phải từ 1 đến 5"
      });
    }

    const [result] = await db.query(
      "INSERT INTO feedbacks (full_name, email_or_phone, feedback_type, rating, content, status) VALUES (?, ?, ?, ?, ?, 'pending')",
      [full_name, email_or_phone, feedback_type || null, numericRating, content]
    );

    const [rows] = await db.query("SELECT * FROM feedbacks WHERE id = ?", [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Gửi góp ý thành công, vui lòng chờ admin duyệt",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi gửi góp ý"
    });
  }
};

export const getFeedbacks = async (req, res) => {
  try {
    await ensureFeedbackModerationSchema();

    const [rows] = await db.query(
      "SELECT * FROM feedbacks WHERE status = 'approved' ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      message: "Lấy danh sách góp ý thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách góp ý"
    });
  }
};

export const getAdminFeedbacks = async (req, res) => {
  try {
    await ensureFeedbackModerationSchema();

    const [rows] = await db.query(
      `SELECT * FROM feedbacks
       ORDER BY status = 'pending' DESC, created_at DESC`
    );

    res.json({
      success: true,
      message: "Lấy danh sách góp ý admin thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách góp ý admin"
    });
  }
};

export const updateFeedbackStatus = async (req, res) => {
  try {
    await ensureFeedbackModerationSchema();

    const { status } = req.body;
    const allowedStatuses = ["pending", "approved", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Trạng thái góp ý không hợp lệ"
      });
    }

    const [result] = await db.query(
      "UPDATE feedbacks SET status = ?, reviewed_at = CASE WHEN ? IN ('approved','rejected') THEN CURRENT_TIMESTAMP ELSE NULL END WHERE id = ?",
      [status, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy góp ý"
      });
    }

    const [rows] = await db.query("SELECT * FROM feedbacks WHERE id = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Cập nhật trạng thái góp ý thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật trạng thái góp ý"
    });
  }
};
