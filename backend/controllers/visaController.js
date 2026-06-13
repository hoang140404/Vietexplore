import db from "../config/db.js";

export const getVisas = async (req, res) => {
  try {
    const { country, visa_type } = req.query;
    let sql = "SELECT * FROM visas WHERE 1=1";
    const params = [];

    if (country) {
      sql += " AND country LIKE ?";
      params.push(`%${country}%`);
    }

    if (visa_type) {
      sql += " AND visa_type LIKE ?";
      params.push(`%${visa_type}%`);
    }

    sql += " ORDER BY id ASC";
    const [rows] = await db.query(sql, params);

    res.json({
      success: true,
      message: "Lấy danh sách visa thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách visa"
    });
  }
};

export const getVisaById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM visas WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy visa"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết visa thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết visa"
    });
  }
};
