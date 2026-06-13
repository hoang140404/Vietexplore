import { useEffect, useMemo, useState } from "react";
import { addCartItem } from "../../services/cartService.js";
import { getHotelDetail, getHotels } from "../../services/hotelService.js";

const initialFilters = {
  keyword: "",
  city: "",
  star: "",
  minPrice: "",
  maxPrice: "",
  sort: ""
};

const initialHotelBookingForm = {
  check_in_date: "",
  check_out_date: "",
  rooms: "1",
  guests: "2"
};

const hotelImageSources = [
  "/images/hotels/1.png",
  "/images/hotels/2.png",
  "/images/hotels/3.png",
  "/images/hotels/4.png"
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const parsePriceFilter = (value) => {
  const normalizedValue = String(value ?? "").replace(/[^\d.]/g, "");
  if (!normalizedValue) return null;

  const price = Number(normalizedValue);
  return Number.isFinite(price) ? price : null;
};

const getNightCount = (checkInDate, checkOutDate) => {
  if (!checkInDate || !checkOutDate) return 0;

  const checkIn = new Date(`${checkInDate}T00:00:00`);
  const checkOut = new Date(`${checkOutDate}T00:00:00`);
  const diffDays = Math.round((checkOut - checkIn) / (24 * 60 * 60 * 1000));

  return Number.isFinite(diffDays) ? Math.max(0, diffDays) : 0;
};

const getHotelImage = (hotel, index = 0) => {
  const storedImage = hotel?.image || hotel?.imageUrl;
  if (typeof storedImage === "string" && storedImage.trim()) {
    return storedImage.trim();
  }

  const numericId = Number(hotel?.id);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % hotelImageSources.length
    : index % hotelImageSources.length;

  return hotelImageSources[imageIndex];
};

const filterHotels = (hotels, filters) => {
  const keyword = normalizeText(filters.keyword);
  const minPrice = parsePriceFilter(filters.minPrice);
  const maxPrice = parsePriceFilter(filters.maxPrice);
  const lowerPrice = minPrice !== null && maxPrice !== null ? Math.min(minPrice, maxPrice) : minPrice;
  const upperPrice = minPrice !== null && maxPrice !== null ? Math.max(minPrice, maxPrice) : maxPrice;

  return hotels.filter((hotel) => {
    const hotelPrice = Number(hotel.price_per_night);
    const keywordMatched =
      !keyword ||
      normalizeText(`${hotel.name} ${hotel.city} ${hotel.address} ${hotel.description}`).includes(keyword);
    const cityMatched = !filters.city || normalizeText(hotel.city).includes(normalizeText(filters.city));
    const starMatched = !filters.star || Number(hotel.star) === Number(filters.star);
    const minMatched = lowerPrice === null || (Number.isFinite(hotelPrice) && hotelPrice >= lowerPrice);
    const maxMatched = upperPrice === null || (Number.isFinite(hotelPrice) && hotelPrice <= upperPrice);

    return keywordMatched && cityMatched && starMatched && minMatched && maxMatched;
  });
};

function HotelExplorer({ user, token, onRequestAuth, onCartChanged, initialFilters: requestedFilters }) {
  const [filters, setFilters] = useState({ ...initialFilters, ...(requestedFilters || {}) });
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [bookingHotel, setBookingHotel] = useState(null);
  const [bookingForm, setBookingForm] = useState(initialHotelBookingForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadHotels = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const data = await getHotels();
        setHotels(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessageType("error");
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadHotels();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const visibleHotels = useMemo(() => {
    const filteredHotels = filterHotels(hotels, filters);

    if (filters.sort === "price_asc") {
      return [...filteredHotels].sort((a, b) => Number(a.price_per_night) - Number(b.price_per_night));
    }

    if (filters.sort === "price_desc") {
      return [...filteredHotels].sort((a, b) => Number(b.price_per_night) - Number(a.price_per_night));
    }

    if (filters.sort === "star_desc") {
      return [...filteredHotels].sort((a, b) => Number(b.star) - Number(a.star));
    }

    return filteredHotels;
  }, [filters, hotels]);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const openDetail = async (hotel, image) => {
    setSelectedHotel({ ...hotel, displayImage: image });

    try {
      const detail = await getHotelDetail(hotel.id);
      setSelectedHotel({ ...detail, displayImage: getHotelImage(detail) });
    } catch {
      setSelectedHotel({ ...hotel, displayImage: image });
    }
  };

  const openBookingForm = (hotel, image = getHotelImage(hotel)) => {
    if (!user || !token) {
      setToast({
        type: "error",
        title: "Bạn chưa đăng nhập",
        text: "Vui lòng đăng nhập để thêm khách sạn vào giỏ hàng."
      });
      onRequestAuth?.("login");
      return;
    }

    setBookingHotel({ ...hotel, displayImage: image });
    setBookingForm(initialHotelBookingForm);
  };

  const updateBookingForm = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  };

  const addHotelToCart = async (event) => {
    event.preventDefault();
    if (!bookingHotel) return;

    const rooms = Number(bookingForm.rooms);
    const guests = Number(bookingForm.guests);
    const nights = getNightCount(bookingForm.check_in_date, bookingForm.check_out_date);

    if (nights < 1) {
      setToast({
        type: "error",
        title: "Ngày lưu trú không hợp lệ",
        text: "Ngày trả phòng phải sau ngày nhận phòng."
      });
      return;
    }

    if (!Number.isInteger(rooms) || rooms < 1 || !Number.isInteger(guests) || guests < 1) {
      setToast({
        type: "error",
        title: "Thông tin khách sạn không hợp lệ",
        text: "Số phòng và số khách phải lớn hơn 0."
      });
      return;
    }

    try {
      await addCartItem(token, {
        item_type: "hotel",
        item_id: bookingHotel.id,
        title: bookingHotel.name,
        price: bookingHotel.price_per_night,
        quantity: rooms * nights,
        image: bookingHotel.displayImage || getHotelImage(bookingHotel),
        check_in_date: bookingForm.check_in_date,
        check_out_date: bookingForm.check_out_date,
        rooms,
        guests
      });

      setMessageType("success");
      setMessage("Đã thêm khách sạn vào giỏ hàng.");
      setToast({
        type: "success",
        title: "Đã thêm vào giỏ hàng",
        text: bookingHotel.name
      });
      setBookingHotel(null);
      setBookingForm(initialHotelBookingForm);
      onCartChanged?.();
    } catch (error) {
      const errorMessage = error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message;
      setMessageType("error");
      setMessage(errorMessage);
      setToast({
        type: "error",
        title: "Thêm vào giỏ hàng thất bại",
        text: errorMessage
      });
    }
  };

  return (
    <section className="tour-explorer" aria-labelledby="hotel-explorer-title">
      {toast && (
        <div className={`tour-toast ${toast.type}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.text}</span>
        </div>
      )}

      <div className="section-heading tour-explorer-heading">
        <h2 id="hotel-explorer-title">Khách sạn</h2>
        <span>Tìm khách sạn, xem chi tiết và đặt qua giỏ hàng</span>
      </div>

      <form className="tour-filter-panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          <span>Từ khóa</span>
          <input name="keyword" value={filters.keyword} onChange={updateFilter} placeholder="Tên khách sạn, địa chỉ..." />
        </label>

        <label>
          <span>Thành phố</span>
          <input name="city" value={filters.city} onChange={updateFilter} placeholder="Đà Nẵng, Hà Nội..." />
        </label>

        <label>
          <span>Số sao</span>
          <select name="star" value={filters.star} onChange={updateFilter}>
            <option value="">Tất cả</option>
            <option value="3">3 sao</option>
            <option value="4">4 sao</option>
            <option value="5">5 sao</option>
          </select>
        </label>

        <label>
          <span>Giá từ</span>
          <input name="minPrice" type="number" min="0" value={filters.minPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Giá đến</span>
          <input name="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Sắp xếp</span>
          <select name="sort" value={filters.sort} onChange={updateFilter}>
            <option value="">Mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="star_desc">Sao cao nhất</option>
          </select>
        </label>

        <button type="button" onClick={resetFilters}>Xóa lọc</button>
      </form>

      {message && <p className={`tour-message ${messageType}`}>{message}</p>}
      {isLoading && <p className="tour-message">Đang tải khách sạn...</p>}

      {!isLoading && (
        <div className="tour-api-grid">
          {visibleHotels.map((hotel, index) => {
            const hotelImage = getHotelImage(hotel, index);

            return (
              <article className="tour-api-card" key={hotel.id}>
                <img src={hotelImage} alt={hotel.name} onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }} />
                <div className="tour-api-content">
                  <div className="tour-api-meta">
                    <span>{hotel.city || "VietExplore"}</span>
                    <small>{hotel.star || 3} sao</small>
                  </div>
                  <h3>{hotel.name}</h3>
                  <p>{hotel.address}</p>
                  <div className="tour-api-price">
                    <strong>{formatCurrency(hotel.price_per_night)}</strong>
                    <small>/ đêm</small>
                  </div>
                  <div className="tour-api-rating">
                    <span>★ {Number(hotel.rating || 5).toFixed(1)}</span>
                    <small>{hotel.amenities || "Tiện nghi cơ bản"}</small>
                  </div>
                  <div className="tour-api-actions">
                    <button type="button" className="secondary-action" onClick={() => openDetail(hotel, hotelImage)}>
                      Xem chi tiết
                    </button>
                    <button type="button" className="primary-action" onClick={() => openBookingForm(hotel, hotelImage)}>
                      Thêm vào giỏ
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {visibleHotels.length === 0 && <p className="tour-empty">Không tìm thấy khách sạn phù hợp.</p>}
        </div>
      )}

      {selectedHotel && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="hotel-detail-title">
          <article className="tour-detail-modal">
            <button type="button" className="tour-detail-close" onClick={() => setSelectedHotel(null)} aria-label="Đóng">
              ×
            </button>
            <img
              src={selectedHotel.displayImage || getHotelImage(selectedHotel)}
              alt={selectedHotel.name}
              onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
            />
            <div className="tour-detail-content">
              <span>{selectedHotel.city} / {selectedHotel.star || 3} sao</span>
              <h3 id="hotel-detail-title">{selectedHotel.name}</h3>
              <p><strong>Địa chỉ:</strong> {selectedHotel.address || "Đang cập nhật"}</p>
              <p><strong>Tiện nghi:</strong> {selectedHotel.amenities || "Đang cập nhật"}</p>
              <p>{selectedHotel.description}</p>
              <div className="tour-detail-footer">
                <strong>{formatCurrency(selectedHotel.price_per_night)}</strong>
                <button type="button" className="primary-action" onClick={() => openBookingForm(selectedHotel, selectedHotel.displayImage)}>
                  Thêm vào giỏ
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {bookingHotel && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="hotel-booking-title">
          <form className="tour-booking-modal" onSubmit={addHotelToCart}>
            <button type="button" className="tour-detail-close" onClick={() => setBookingHotel(null)} aria-label="Đóng">
              ×
            </button>

            <div className="tour-booking-summary">
              <img
                src={bookingHotel.displayImage || getHotelImage(bookingHotel)}
                alt={bookingHotel.name}
                onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
              />
              <div>
                <span>Đặt khách sạn</span>
                <h3 id="hotel-booking-title">{bookingHotel.name}</h3>
                <p>{bookingHotel.address || bookingHotel.city}</p>
                <strong>{formatCurrency(bookingHotel.price_per_night)}/đêm</strong>
              </div>
            </div>

            <div className="tour-booking-fields">
              <label>
                <span>Ngày nhận phòng</span>
                <input
                  type="date"
                  name="check_in_date"
                  value={bookingForm.check_in_date}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Ngày trả phòng</span>
                <input
                  type="date"
                  name="check_out_date"
                  value={bookingForm.check_out_date}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số phòng</span>
                <input
                  type="number"
                  name="rooms"
                  min="1"
                  value={bookingForm.rooms}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số khách</span>
                <input
                  type="number"
                  name="guests"
                  min="1"
                  value={bookingForm.guests}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số đêm</span>
                <input value={getNightCount(bookingForm.check_in_date, bookingForm.check_out_date)} readOnly />
              </label>
            </div>

            <div className="tour-booking-total">
              <span>Tạm tính</span>
              <strong>
                {formatCurrency(Number(bookingHotel.price_per_night) * getNightCount(bookingForm.check_in_date, bookingForm.check_out_date) * Number(bookingForm.rooms || 0))}
              </strong>
            </div>

            <button type="submit" className="tour-booking-submit">
              Thêm khách sạn vào giỏ
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default HotelExplorer;
