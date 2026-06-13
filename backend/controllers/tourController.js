import db from "../config/db.js";

const tourSelect = `
  SELECT
    id, title, slug, location, region, category, duration, departure,
    price, old_price, image, image AS imageUrl, description,
    itinerary, rating, available_slots, is_featured, is_hot_deal,
    created_at, updated_at
  FROM tours
`;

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

export const getTours = async (req, res) => {
  try {
    const { keyword, region, category, minPrice, maxPrice, duration, sort } = req.query;
    const minPriceNumber = Number(minPrice);
    const maxPriceNumber = Number(maxPrice);
    let sql = `${tourSelect} WHERE 1=1`;
    const params = [];

    if (keyword) {
      sql += " AND (title LIKE ? OR location LIKE ? OR description LIKE ?)";
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }

    if (region) {
      sql += " AND region = ?";
      params.push(region);
    }

    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }

    if (duration) {
      sql += " AND duration LIKE ?";
      params.push(`%${duration}%`);
    }

    if (minPrice !== undefined && minPrice !== "" && Number.isFinite(minPriceNumber)) {
      sql += " AND price >= ?";
      params.push(minPriceNumber);
    }

    if (maxPrice !== undefined && maxPrice !== "" && Number.isFinite(maxPriceNumber)) {
      sql += " AND price <= ?";
      params.push(maxPriceNumber);
    }

    if (sort === "price_asc") {
      sql += " ORDER BY price ASC";
    } else if (sort === "price_desc") {
      sql += " ORDER BY price DESC";
    } else {
      sql += " ORDER BY is_featured DESC, id ASC";
    }

    const [rows] = await db.query(sql, params);

    res.json({
      success: true,
      message: "Lấy danh sách tour thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách tour"
    });
  }
};

export const getFeaturedTours = async (req, res) => {
  try {
    const [rows] = await db.query(`${tourSelect} WHERE is_featured = 1 ORDER BY id ASC`);
    res.json({
      success: true,
      message: "Lấy tour nổi bật thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy tour nổi bật"
    });
  }
};

export const getHotDealTours = async (req, res) => {
  try {
    const [rows] = await db.query(`${tourSelect} WHERE is_hot_deal = 1 ORDER BY id ASC`);
    res.json({
      success: true,
      message: "Lấy tour khuyến mãi thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy tour khuyến mãi"
    });
  }
};

export const getTourById = async (req, res) => {
  try {
    const [rows] = await db.query(`${tourSelect} WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tour"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết tour thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết tour"
    });
  }
};

export const getTourBySlug = async (req, res) => {
  try {
    const [rows] = await db.query(`${tourSelect} WHERE slug = ?`, [req.params.slug]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tour"
      });
    }

    res.json({
      success: true,
      message: "Lấy chi tiết tour thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy chi tiết tour"
    });
  }
};

export const createTour = async (req, res) => {
  try {
    const {
      title,
      slug,
      location,
      region,
      category,
      duration,
      departure,
      price,
      old_price,
      image,
      description,
      itinerary,
      rating = 5,
      available_slots = 20,
      is_featured = 0,
      is_hot_deal = 0
    } = req.body;

    if (!title || !location || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên tour, địa điểm và giá tour"
      });
    }

    const finalSlug = slug?.trim() || createSlug(title);

    const [existing] = await db.query("SELECT id FROM tours WHERE slug = ?", [finalSlug]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug tour đã tồn tại"
      });
    }

    const [result] = await db.query(
      `INSERT INTO tours
       (title, slug, location, region, category, duration, departure, price, old_price, image,
        description, itinerary, rating, available_slots, is_featured, is_hot_deal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        finalSlug,
        location,
        region || null,
        category || null,
        duration || null,
        departure || null,
        Number(price),
        old_price || null,
        image || null,
        description || null,
        itinerary || null,
        Number(rating) || 5,
        Number(available_slots) || 20,
        Number(Boolean(is_featured)),
        Number(Boolean(is_hot_deal))
      ]
    );

    const [rows] = await db.query(`${tourSelect} WHERE id = ?`, [result.insertId]);

    res.status(201).json({
      success: true,
      message: "Thêm tour thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi thêm tour"
    });
  }
};

export const updateTour = async (req, res) => {
  try {
    const [currentRows] = await db.query("SELECT * FROM tours WHERE id = ?", [req.params.id]);

    if (currentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tour"
      });
    }

    const current = currentRows[0];
    const payload = req.body;
    const finalTitle = payload.title ?? current.title;
    const finalSlug = payload.slug?.trim() || current.slug || createSlug(finalTitle);

    const [existing] = await db.query("SELECT id FROM tours WHERE slug = ? AND id <> ?", [finalSlug, req.params.id]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Slug tour đã tồn tại"
      });
    }

    await db.query(
      `UPDATE tours SET
        title = ?, slug = ?, location = ?, region = ?, category = ?, duration = ?, departure = ?,
        price = ?, old_price = ?, image = ?, description = ?, itinerary = ?, rating = ?,
        available_slots = ?, is_featured = ?, is_hot_deal = ?
       WHERE id = ?`,
      [
        finalTitle,
        finalSlug,
        payload.location ?? current.location,
        payload.region ?? current.region,
        payload.category ?? current.category,
        payload.duration ?? current.duration,
        payload.departure ?? current.departure,
        payload.price !== undefined ? Number(payload.price) : current.price,
        payload.old_price !== undefined ? payload.old_price : current.old_price,
        payload.image ?? current.image,
        payload.description ?? current.description,
        payload.itinerary ?? current.itinerary,
        payload.rating !== undefined ? Number(payload.rating) : current.rating,
        payload.available_slots !== undefined ? Number(payload.available_slots) : current.available_slots,
        payload.is_featured !== undefined ? Number(Boolean(payload.is_featured)) : current.is_featured,
        payload.is_hot_deal !== undefined ? Number(Boolean(payload.is_hot_deal)) : current.is_hot_deal,
        req.params.id
      ]
    );

    const [rows] = await db.query(`${tourSelect} WHERE id = ?`, [req.params.id]);

    res.json({
      success: true,
      message: "Cập nhật tour thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật tour"
    });
  }
};

export const deleteTour = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM tours WHERE id = ?", [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tour"
      });
    }

    res.json({
      success: true,
      message: "Xóa tour thành công",
      data: { id: Number(req.params.id) }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa tour"
    });
  }
};
