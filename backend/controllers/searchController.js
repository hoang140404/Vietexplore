import db from "../config/db.js";

export const searchAll = async (req, res) => {
  try {
    const { keyword = "" } = req.query;
    const searchKeyword = `%${keyword}%`;

    const [tours] = await db.query(
      `SELECT 'tour' AS type, id, title, location AS subtitle, price, image, CONCAT('/tours/', id) AS url
       FROM tours
       WHERE title LIKE ? OR location LIKE ? OR description LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    const [hotels] = await db.query(
      `SELECT 'hotel' AS type, id, name AS title, city AS subtitle, price_per_night AS price, image, CONCAT('/hotels/', id) AS url
       FROM hotels
       WHERE name LIKE ? OR city LIKE ? OR address LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    const [flights] = await db.query(
      `SELECT
         'flight' AS type,
         id,
         CONCAT(airline, ' ', from_city, ' - ', to_city) AS title,
         CAST(departure_date AS CHAR) AS subtitle,
         price,
         NULL AS image,
         '/flights' AS url
       FROM flights
       WHERE airline LIKE ? OR from_city LIKE ? OR to_city LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    const [visas] = await db.query(
      `SELECT 'visa' AS type, id, CONCAT('Visa ', country) AS title, processing_time AS subtitle, price, image, CONCAT('/visa/', id) AS url
       FROM visas
       WHERE country LIKE ? OR visa_type LIKE ? OR description LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    const [products] = await db.query(
      `SELECT 'product' AS type, id, name AS title, category AS subtitle, price, image, CONCAT('/shop/', id) AS url
       FROM products
       WHERE name LIKE ? OR category LIKE ? OR description LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    const [news] = await db.query(
      `SELECT 'news' AS type, id, title, category AS subtitle, NULL AS price, image, CONCAT('/news/', id) AS url
       FROM news
       WHERE title LIKE ? OR category LIKE ? OR summary LIKE ?
       LIMIT 10`,
      [searchKeyword, searchKeyword, searchKeyword]
    );

    res.json({
      success: true,
      message: "Tìm kiếm thành công",
      data: {
        tours,
        hotels,
        flights,
        visas,
        products,
        news
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tìm kiếm"
    });
  }
};
