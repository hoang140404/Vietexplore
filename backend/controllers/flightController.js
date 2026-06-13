import db from "../config/db.js";

const buildFlightQuery = (query) => {
  const { from, to, departureDate, returnDate, ticketClass } = query;
  let sql = "SELECT * FROM flights WHERE 1=1";
  const params = [];

  if (from) {
    sql += " AND from_city LIKE ?";
    params.push(`%${from}%`);
  }

  if (to) {
    sql += " AND to_city LIKE ?";
    params.push(`%${to}%`);
  }

  if (departureDate) {
    sql += " AND departure_date = ?";
    params.push(departureDate);
  }

  if (returnDate) {
    sql += " AND return_date = ?";
    params.push(returnDate);
  }

  if (ticketClass) {
    sql += " AND ticket_class = ?";
    params.push(ticketClass);
  }

  sql += " ORDER BY departure_date ASC, departure_time ASC";
  return { sql, params };
};

export const getFlights = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM flights ORDER BY departure_date ASC, departure_time ASC");
    res.json({
      success: true,
      message: "Lấy danh sách chuyến bay thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách chuyến bay"
    });
  }
};

export const searchFlights = async (req, res) => {
  try {
    const { sql, params } = buildFlightQuery(req.query);
    const [rows] = await db.query(sql, params);
    res.json({
      success: true,
      message: "Tìm chuyến bay thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tìm chuyến bay"
    });
  }
};
