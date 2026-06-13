import { useEffect, useMemo, useState } from "react";
import { addCartItem } from "../../services/cartService.js";
import { getFeaturedTours, getHotDealTours, getTourDetail, getTours } from "../../services/tourService.js";
import { tourSlideImages } from "../../utils/tourImages.js";

const initialFilters = {
  keyword: "",
  region: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  duration: "",
  sort: ""
};

const initialBookingForm = {
  departure_date: "",
  adults: "1",
  children: "0",
  pickup_point: "",
  note: ""
};

const tourImageSources = tourSlideImages;

const viewConfig = {
  all: {
    title: "Danh sách tour du lịch",
    message: "Lấy danh sách tour thành công"
  },
  featured: {
    title: "Tour nổi bật",
    message: "Lấy tour nổi bật thành công"
  },
  deals: {
    title: "Tour khuyến mãi",
    message: "Lấy tour khuyến mãi thành công"
  }
};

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

const getTourImage = (tour, index = 0) => {
  const storedImage = tour?.image || tour?.imageUrl;
  if (typeof storedImage === "string" && storedImage.trim()) {
    return storedImage.trim();
  }

  const numericId = Number(tour?.id);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % tourImageSources.length
    : index % tourImageSources.length;

  return tourImageSources[imageIndex];
};

const isTourAvailable = (tour) => Number(tour?.available_slots || 0) > 0;

const filterTours = (tours, filters) => {
  const keyword = normalizeText(filters.keyword);
  const minPrice = parsePriceFilter(filters.minPrice);
  const maxPrice = parsePriceFilter(filters.maxPrice);
  const lowerPrice = minPrice !== null && maxPrice !== null ? Math.min(minPrice, maxPrice) : minPrice;
  const upperPrice = minPrice !== null && maxPrice !== null ? Math.max(minPrice, maxPrice) : maxPrice;

  return tours.filter((tour) => {
    const tourPrice = Number(tour.price);
    const keywordMatched =
      !keyword ||
      normalizeText(`${tour.title} ${tour.location} ${tour.description}`).includes(keyword);
    const regionMatched = !filters.region || tour.region === filters.region;
    const categoryMatched = !filters.category || tour.category === filters.category;
    const durationMatched = !filters.duration || normalizeText(tour.duration).includes(normalizeText(filters.duration));
    const minMatched = lowerPrice === null || (Number.isFinite(tourPrice) && tourPrice >= lowerPrice);
    const maxMatched = upperPrice === null || (Number.isFinite(tourPrice) && tourPrice <= upperPrice);

    return keywordMatched && regionMatched && categoryMatched && durationMatched && minMatched && maxMatched;
  });
};

function TourExplorer({ user, token, onRequestAuth, onCartChanged, initialView, initialFilters: requestedFilters }) {
  const [view, setView] = useState(initialView && viewConfig[initialView] ? initialView : "all");
  const [filters, setFilters] = useState({ ...initialFilters, ...(requestedFilters || {}) });
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [bookingTour, setBookingTour] = useState(null);
  const [bookingForm, setBookingForm] = useState(initialBookingForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (initialView && viewConfig[initialView]) {
      setView(initialView);
    }

    if (requestedFilters) {
      setFilters({ ...initialFilters, ...requestedFilters });
    }
  }, [initialView, requestedFilters]);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const loadTours = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const data =
          view === "featured"
            ? await getFeaturedTours()
            : view === "deals"
              ? await getHotDealTours()
              : await getTours();

        setTours(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessageType("error");
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTours();
  }, [view]);

  const visibleTours = useMemo(() => {
    const filteredTours = filterTours(tours, filters);

    if (filters.sort === "price_asc") {
      return [...filteredTours].sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (filters.sort === "price_desc") {
      return [...filteredTours].sort((a, b) => Number(b.price) - Number(a.price));
    }

    return filteredTours;
  }, [filters, tours, view]);

  const regionOptions = useMemo(
    () => Array.from(new Set(tours.map((tour) => tour.region).filter(Boolean))),
    [tours]
  );

  const categoryOptions = useMemo(
    () => Array.from(new Set(tours.map((tour) => tour.category).filter(Boolean))),
    [tours]
  );

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const openDetail = async (tour, image) => {
    setSelectedTour({ ...tour, displayImage: image });

    try {
      const detail = await getTourDetail(tour.id);
      setSelectedTour({ ...detail, displayImage: getTourImage(detail) });
    } catch {
      setSelectedTour({ ...tour, displayImage: image });
    }
  };

  const openBookingForm = (tour, image = getTourImage(tour)) => {
    if (!isTourAvailable(tour)) {
      setToast({
        type: "error",
        title: "Tour đã hết chỗ",
        text: "Vui lòng chọn tour khác hoặc liên hệ VietExplore để được tư vấn."
      });
      return;
    }

    if (!user || !token) {
      setToast({
        type: "error",
        title: "Bạn chưa đăng nhập",
        text: "Vui lòng đăng nhập để thêm tour vào giỏ hàng."
      });
      onRequestAuth?.("login");
      return;
    }

    setBookingTour({ ...tour, displayImage: image });
    setBookingForm(initialBookingForm);
  };

  const updateBookingForm = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  };

  const addTourToCart = async (event) => {
    event.preventDefault();
    if (!bookingTour) return;

    const adults = Number(bookingForm.adults);
    const children = Number(bookingForm.children);

    if (!bookingForm.departure_date) {
      setToast({
        type: "error",
        title: "Thiếu ngày khởi hành",
        text: "Vui lòng chọn ngày khởi hành cho tour."
      });
      return;
    }

    if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0) {
      setToast({
        type: "error",
        title: "Số khách không hợp lệ",
        text: "Tour cần ít nhất 1 người lớn, số trẻ em không được âm."
      });
      return;
    }

    try {
      await addCartItem(token, {
        item_type: "tour",
        item_id: bookingTour.id,
        title: bookingTour.title,
        price: bookingTour.price,
        quantity: adults + children,
        image: bookingTour.displayImage || getTourImage(bookingTour),
        departure_date: bookingForm.departure_date,
        adults,
        children,
        pickup_point: bookingForm.pickup_point.trim(),
        note: bookingForm.note.trim()
      });

      setMessageType("success");
      setMessage("Đã thêm tour vào giỏ hàng.");
      setToast({
        type: "success",
        title: "Đã thêm vào giỏ hàng",
        text: bookingTour.title
      });
      setBookingTour(null);
      setBookingForm(initialBookingForm);
      onCartChanged?.();
    } catch (error) {
      setMessageType("error");
      const errorMessage = error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message;
      setMessage(errorMessage);
      setToast({
        type: "error",
        title: "Thêm vào giỏ hàng thất bại",
        text: errorMessage
      });
    }
  };

  return (
    <section className="tour-explorer" aria-labelledby="tour-explorer-title">
      {toast && (
        <div className={`tour-toast ${toast.type}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.text}</span>
        </div>
      )}

      <div className="section-heading tour-explorer-heading">
        <h2 id="tour-explorer-title">{viewConfig[view].title}</h2>
        <span>Chọn tour, xem chi tiết và đặt qua giỏ hàng</span>
      </div>

      <div className="tour-tabs" role="tablist" aria-label="Loại danh sách tour">
        <button type="button" className={view === "all" ? "active" : ""} onClick={() => setView("all")}>
          Tất cả tour
        </button>
        <button type="button" className={view === "featured" ? "active" : ""} onClick={() => setView("featured")}>
          Tour nổi bật
        </button>
        <button type="button" className={view === "deals" ? "active" : ""} onClick={() => setView("deals")}>
          Tour khuyến mãi
        </button>
      </div>

      <form className="tour-filter-panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          <span>Từ khóa</span>
          <input name="keyword" value={filters.keyword} onChange={updateFilter} placeholder="Đà Nẵng, Sapa..." />
        </label>

        <label>
          <span>Khu vực</span>
          <select name="region" value={filters.region} onChange={updateFilter}>
            <option value="">Tất cả khu vực</option>
            {regionOptions.map((region) => (
              <option value={region} key={region}>{region}</option>
            ))}
          </select>
        </label>

        <label>
          <span>Loại tour</span>
          <select name="category" value={filters.category} onChange={updateFilter}>
            <option value="">Tất cả loại tour</option>
            {categoryOptions.map((category) => (
              <option value={category} key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label>
          <span>Thời gian</span>
          <input name="duration" value={filters.duration} onChange={updateFilter} placeholder="3N2Đ" />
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
          </select>
        </label>

        <button type="button" onClick={resetFilters}>Xóa lọc</button>
      </form>

      {message && <p className={`tour-message ${messageType}`}>{message}</p>}
      {isLoading && <p className="tour-message">Đang tải tour...</p>}

      {!isLoading && (
        <div className="tour-api-grid">
          {visibleTours.map((tour, index) => {
            const tourImage = getTourImage(tour, index);

            return (
            <article className="tour-api-card" key={tour.id}>
              <img src={tourImage} alt={tour.title} onError={(event) => { event.currentTarget.src = "/slides/tour.png"; }} />
              <div className="tour-api-content">
                <div className="tour-api-meta">
                  <span>{tour.region || "VietExplore"}</span>
                  <small>{tour.duration || "Linh hoạt"}</small>
                </div>
                <h3>{tour.title}</h3>
                <p>{tour.location}</p>
                <div className="tour-api-price">
                  <strong>{formatCurrency(tour.price)}</strong>
                  {tour.old_price && <del>{formatCurrency(tour.old_price)}</del>}
                </div>
                <div className="tour-api-rating">
                  <span>★ {Number(tour.rating || 5).toFixed(1)}</span>
                  <small>{isTourAvailable(tour) ? `Còn ${tour.available_slots || 0} chỗ` : "Hết chỗ"}</small>
                </div>
                <div className="tour-api-actions">
          <button type="button" className="secondary-action" onClick={() => openDetail(tour, tourImage)}>
            Xem chi tiết
          </button>
                  <button type="button" className="primary-action" onClick={() => openBookingForm(tour, tourImage)} disabled={!isTourAvailable(tour)}>
                    {isTourAvailable(tour) ? "Thêm vào giỏ" : "Hết chỗ"}
                  </button>
                </div>
              </div>
            </article>
            );
          })}

          {visibleTours.length === 0 && <p className="tour-empty">Không tìm thấy tour phù hợp.</p>}
        </div>
      )}

      {selectedTour && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="tour-detail-title">
          <article className="tour-detail-modal">
            <button type="button" className="tour-detail-close" onClick={() => setSelectedTour(null)} aria-label="Đóng">
              ×
            </button>
            <img
              src={selectedTour.displayImage || getTourImage(selectedTour)}
              alt={selectedTour.title}
              onError={(event) => { event.currentTarget.src = "/slides/tour.png"; }}
            />
            <div className="tour-detail-content">
              <span>{selectedTour.region} / {selectedTour.category}</span>
              <h3 id="tour-detail-title">{selectedTour.title}</h3>
              <p><strong>Địa điểm:</strong> {selectedTour.location}</p>
              <p><strong>Thời gian:</strong> {selectedTour.duration || "Đang cập nhật"}</p>
              <p><strong>Khởi hành:</strong> {selectedTour.departure || "Theo lịch tư vấn"}</p>
              <p>{selectedTour.description}</p>
              {selectedTour.itinerary && <p><strong>Lịch trình:</strong> {selectedTour.itinerary}</p>}
              <div className="tour-detail-footer">
                <strong>{formatCurrency(selectedTour.price)}</strong>
                <button type="button" className="primary-action" onClick={() => openBookingForm(selectedTour, selectedTour.displayImage)} disabled={!isTourAvailable(selectedTour)}>
                  {isTourAvailable(selectedTour) ? "Thêm vào giỏ" : "Hết chỗ"}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {bookingTour && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="tour-booking-title">
          <form className="tour-booking-modal" onSubmit={addTourToCart}>
            <button type="button" className="tour-detail-close" onClick={() => setBookingTour(null)} aria-label="Đóng">
              ×
            </button>

            <div className="tour-booking-summary">
              <img
                src={bookingTour.displayImage || getTourImage(bookingTour)}
                alt={bookingTour.title}
                onError={(event) => { event.currentTarget.src = "/slides/tour.png"; }}
              />
              <div>
                <span>Đặt tour</span>
                <h3 id="tour-booking-title">{bookingTour.title}</h3>
                <p>{bookingTour.location}</p>
                <strong>{formatCurrency(bookingTour.price)}/người</strong>
              </div>
            </div>

            <div className="tour-booking-fields">
              <label>
                <span>Ngày khởi hành</span>
                <input
                  type="date"
                  name="departure_date"
                  value={bookingForm.departure_date}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số người lớn</span>
                <input
                  type="number"
                  name="adults"
                  min="1"
                  value={bookingForm.adults}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số trẻ em</span>
                <input
                  type="number"
                  name="children"
                  min="0"
                  value={bookingForm.children}
                  onChange={updateBookingForm}
                />
              </label>

              <label>
                <span>Điểm đón nếu có</span>
                <input
                  name="pickup_point"
                  value={bookingForm.pickup_point}
                  onChange={updateBookingForm}
                  placeholder="Ví dụ: 144 Kiều Phú, Hà Nội"
                />
              </label>

              <label className="tour-booking-note">
                <span>Ghi chú</span>
                <textarea
                  name="note"
                  rows="3"
                  value={bookingForm.note}
                  onChange={updateBookingForm}
                  placeholder="Yêu cầu ăn uống, phòng riêng, hỗ trợ thêm..."
                ></textarea>
              </label>
            </div>

            <div className="tour-booking-total">
              <span>Tạm tính</span>
              <strong>{formatCurrency(Number(bookingTour.price) * (Number(bookingForm.adults || 0) + Number(bookingForm.children || 0)))}</strong>
            </div>

            <button type="submit" className="tour-booking-submit">
              Thêm tour vào giỏ
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default TourExplorer;
