import db from "../config/db.js";

export const getProducts = async (req, res) => {
  try {
    const { category, keyword, minPrice, maxPrice } = req.query;
    const minPriceNumber = Number(minPrice);
    const maxPriceNumber = Number(maxPrice);
    let sql = "SELECT * FROM products WHERE 1=1";
    const params = [];

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (keyword) {
      sql += " AND (name LIKE ? OR description LIKE ?)";
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    if (minPrice !== undefined && minPrice !== "" && Number.isFinite(minPriceNumber)) {
      sql += " AND price >= ?";
      params.push(minPriceNumber);
    }

    if (maxPrice !== undefined && maxPrice !== "" && Number.isFinite(maxPriceNumber)) {
      sql += " AND price <= ?";
      params.push(maxPriceNumber);
    }

    sql += " ORDER BY id ASC";
    const [rows] = await db.query(sql, params);

    res.json({
      success: true,
      message: "Lấy danh sách sản phẩm thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách sản phẩm"
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy sản phẩm"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết sản phẩm thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết sản phẩm"
    });
  }
};
