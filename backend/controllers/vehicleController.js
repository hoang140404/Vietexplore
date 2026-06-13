import db from "../config/db.js";

const buildVehicleQuery = (query) => {
  const { seats, type } = query;
  let sql = "SELECT * FROM vehicles WHERE 1=1";
  const params = [];

  if (seats) {
    sql += " AND seats >= ?";
    params.push(Number(seats));
  }

  if (type) {
    sql += " AND vehicle_type LIKE ?";
    params.push(`%${type}%`);
  }

  sql += " ORDER BY seats ASC, price_per_day ASC";
  return { sql, params };
};

export const getVehicles = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM vehicles ORDER BY seats ASC");
    res.json({
      success: true,
      message: "Lấy danh sách xe thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách xe"
    });
  }
};

export const searchVehicles = async (req, res) => {
  try {
    const { sql, params } = buildVehicleQuery(req.query);
    const [rows] = await db.query(sql, params);
    res.json({
      success: true,
      message: "Tìm xe thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tìm xe"
    });
  }
};
