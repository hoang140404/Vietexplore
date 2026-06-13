import db from "../config/db.js";

export const getNews = async (req, res) => {
  try {
    const { category, keyword } = req.query;
    let sql = "SELECT * FROM news WHERE 1=1";
    const params = [];

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (keyword) {
      sql += " AND (title LIKE ? OR summary LIKE ? OR content LIKE ?)";
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    sql += " ORDER BY created_at DESC";
    const [rows] = await db.query(sql, params);

    res.json({
      success: true,
      message: "Lấy danh sách tin tức thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách tin tức"
    });
  }
};

export const getNewsById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM news WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tin tức"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết tin tức thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết tin tức"
    });
  }
};

export const getNewsBySlug = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM news WHERE slug = ?", [req.params.slug]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tin tức"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết tin tức thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết tin tức"
    });
  }
};
