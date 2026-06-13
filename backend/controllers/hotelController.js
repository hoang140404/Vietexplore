import db from "../config/db.js";

export const getHotels = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, star, keyword } = req.query;
    const minPriceNumber = Number(minPrice);
    const maxPriceNumber = Number(maxPrice);
    const starNumber = Number(star);
    let sql = "SELECT * FROM hotels WHERE 1=1";
    const params = [];

    if (city) {
      sql += " AND city LIKE ?";
      params.push(`%${city}%`);
    }

    if (minPrice !== undefined && minPrice !== "" && Number.isFinite(minPriceNumber)) {
      sql += " AND price_per_night >= ?";
      params.push(minPriceNumber);
    }

    if (maxPrice !== undefined && maxPrice !== "" && Number.isFinite(maxPriceNumber)) {
      sql += " AND price_per_night <= ?";
      params.push(maxPriceNumber);
    }

    if (star !== undefined && star !== "" && Number.isFinite(starNumber)) {
      sql += " AND star = ?";
      params.push(starNumber);
    }

    if (keyword) {
      sql += " AND (name LIKE ? OR address LIKE ? OR description LIKE ?)";
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    sql += " ORDER BY rating DESC, id ASC";
    const [rows] = await db.query(sql, params);

    res.json({
      success: true,
      message: "Lấy danh sách khách sạn thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách khách sạn"
    });
  }
};

export const getHotelById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM hotels WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khách sạn"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết khách sạn thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết khách sạn"
    });
  }
};
