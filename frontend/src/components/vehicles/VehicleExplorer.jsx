import { useEffect, useMemo, useState } from "react";
import { addCartItem } from "../../services/cartService.js";
import { sendFeedback } from "../../services/feedbackService.js";
import { getVehicles } from "../../services/vehicleService.js";

const initialFilters = {
  seats: "",
  type: "",
  minPrice: "",
  maxPrice: "",
  days: "1",
  sort: ""
};

const initialConsultForm = {
  fullName: "",
  contact: "",
  content: ""
};

const initialVehicleBookingForm = {
  vehicle_pickup_point: "",
  dropoff_point: "",
  rental_date: "",
  rental_days: "1",
  vehicle_type_detail: ""
};

const vehicleImageSources = [
  "/images/vehicles/1.png",
  "/images/vehicles/2.png",
  "/images/vehicles/3.png",
  "/images/vehicles/4.png"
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

const getVehicleImage = (vehicle, index = 0) => {
  const storedImage = vehicle?.image || vehicle?.imageUrl;
  if (typeof storedImage === "string" && storedImage.trim()) {
    return storedImage.trim();
  }

  const numericId = Number(vehicle?.id);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % vehicleImageSources.length
    : index % vehicleImageSources.length;

  return vehicleImageSources[imageIndex];
};

const getRentalDays = (value) => {
  const days = Number(value);
  return Number.isInteger(days) && days > 0 ? days : 1;
};

const filterVehicles = (vehicles, filters) => {
  const minPrice = parsePriceFilter(filters.minPrice);
  const maxPrice = parsePriceFilter(filters.maxPrice);
  const lowerPrice = minPrice !== null && maxPrice !== null ? Math.min(minPrice, maxPrice) : minPrice;
  const upperPrice = minPrice !== null && maxPrice !== null ? Math.max(minPrice, maxPrice) : maxPrice;

  return vehicles.filter((vehicle) => {
    const vehiclePrice = Number(vehicle.price_per_day);
    const seatsMatched = !filters.seats || Number(vehicle.seats) >= Number(filters.seats);
    const typeMatched = !filters.type || normalizeText(vehicle.vehicle_type).includes(normalizeText(filters.type));
    const minMatched = lowerPrice === null || (Number.isFinite(vehiclePrice) && vehiclePrice >= lowerPrice);
    const maxMatched = upperPrice === null || (Number.isFinite(vehiclePrice) && vehiclePrice <= upperPrice);

    return seatsMatched && typeMatched && minMatched && maxMatched;
  });
};

function VehicleExplorer({ user, token, onRequestAuth, onCartChanged, initialFilters: requestedFilters }) {
  const [filters, setFilters] = useState({ ...initialFilters, ...(requestedFilters || {}) });
  const [vehicles, setVehicles] = useState([]);
  const [consultForm, setConsultForm] = useState(initialConsultForm);
  const [bookingVehicle, setBookingVehicle] = useState(null);
  const [bookingForm, setBookingForm] = useState(initialVehicleBookingForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConsulting, setIsConsulting] = useState(false);

  useEffect(() => {
    if (requestedFilters) {
      setFilters({ ...initialFilters, ...requestedFilters });
    }
  }, [requestedFilters]);

  useEffect(() => {
    const loadVehicles = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const data = await getVehicles();
        setVehicles(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessageType("error");
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadVehicles();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!user) return;

    setConsultForm((current) => ({
      fullName: current.fullName || user.full_name || "",
      contact: current.contact || user.phone || user.email || "",
      content: current.content
    }));
  }, [user]);

  const visibleVehicles = useMemo(() => {
    const filteredVehicles = filterVehicles(vehicles, filters);

    if (filters.sort === "price_asc") {
      return [...filteredVehicles].sort((a, b) => Number(a.price_per_day) - Number(b.price_per_day));
    }

    if (filters.sort === "price_desc") {
      return [...filteredVehicles].sort((a, b) => Number(b.price_per_day) - Number(a.price_per_day));
    }

    if (filters.sort === "seats_asc") {
      return [...filteredVehicles].sort((a, b) => Number(a.seats) - Number(b.seats));
    }

    return filteredVehicles;
  }, [filters, vehicles]);

  const rentalDays = getRentalDays(filters.days);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const updateConsultForm = (event) => {
    const { name, value } = event.target;
    setConsultForm((current) => ({ ...current, [name]: value }));
  };

  const openBookingForm = (vehicle, image = getVehicleImage(vehicle)) => {
    if (!user || !token) {
      setToast({
        type: "error",
        title: "Bạn chưa đăng nhập",
        text: "Vui lòng đăng nhập để thêm dịch vụ thuê xe vào giỏ hàng."
      });
      onRequestAuth?.("login");
      return;
    }

    setBookingVehicle({ ...vehicle, displayImage: image });
    setBookingForm({
      ...initialVehicleBookingForm,
      rental_days: String(rentalDays),
      vehicle_type_detail: vehicle.vehicle_type || ""
    });
  };

  const updateBookingForm = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  };

  const addVehicleToCart = async (event) => {
    event.preventDefault();
    if (!bookingVehicle) return;

    const days = getRentalDays(bookingForm.rental_days);

    if (!bookingForm.vehicle_pickup_point.trim() || !bookingForm.dropoff_point.trim() || !bookingForm.rental_date) {
      setToast({
        type: "error",
        title: "Thiếu thông tin thuê xe",
        text: "Vui lòng nhập điểm đón, điểm trả và ngày thuê."
      });
      return;
    }

    try {
      await addCartItem(token, {
        item_type: "vehicle",
        item_id: bookingVehicle.id,
        title: bookingVehicle.vehicle_type,
        price: bookingVehicle.price_per_day,
        quantity: days,
        image: bookingVehicle.displayImage || getVehicleImage(bookingVehicle),
        vehicle_pickup_point: bookingForm.vehicle_pickup_point.trim(),
        dropoff_point: bookingForm.dropoff_point.trim(),
        rental_date: bookingForm.rental_date,
        rental_days: days,
        vehicle_type_detail: bookingForm.vehicle_type_detail.trim() || bookingVehicle.vehicle_type
      });

      setMessageType("success");
      setMessage("Đã thêm dịch vụ thuê xe vào giỏ hàng.");
      setToast({
        type: "success",
        title: "Đã thêm vào giỏ hàng",
        text: `${bookingVehicle.vehicle_type} - ${days} ngày`
      });
      setBookingVehicle(null);
      setBookingForm(initialVehicleBookingForm);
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

  const submitConsultRequest = async (event) => {
    event.preventDefault();
    setIsConsulting(true);
    setMessage("");

    try {
      await sendFeedback({
        full_name: consultForm.fullName.trim(),
        email_or_phone: consultForm.contact.trim(),
        feedback_type: "Tư vấn thuê xe",
        rating: 5,
        content: consultForm.content.trim()
      });

      setMessageType("success");
      setMessage("Đã gửi yêu cầu tư vấn thuê xe.");
      setToast({
        type: "success",
        title: "Đã gửi yêu cầu tư vấn",
        text: "VietExplore sẽ liên hệ lại với bạn."
      });
      setConsultForm((current) => ({ ...current, content: "" }));
    } catch (error) {
      const errorMessage = error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message;
      setMessageType("error");
      setMessage(errorMessage);
      setToast({
        type: "error",
        title: "Gửi tư vấn thất bại",
        text: errorMessage
      });
    } finally {
      setIsConsulting(false);
    }
  };

  return (
    <section className="tour-explorer" aria-labelledby="vehicle-explorer-title">
      {toast && (
        <div className={`tour-toast ${toast.type}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.text}</span>
        </div>
      )}

      <div className="section-heading tour-explorer-heading">
        <h2 id="vehicle-explorer-title">Thuê xe du lịch</h2>
        <span>Chọn xe, tính giá theo số ngày và gửi yêu cầu tư vấn</span>
      </div>

      <form className="tour-filter-panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          <span>Số chỗ tối thiểu</span>
          <select name="seats" value={filters.seats} onChange={updateFilter}>
            <option value="">Tất cả</option>
            <option value="4">4 chỗ</option>
            <option value="7">7 chỗ</option>
            <option value="16">16 chỗ</option>
            <option value="29">29 chỗ</option>
            <option value="45">45 chỗ</option>
          </select>
        </label>

        <label>
          <span>Loại xe</span>
          <input name="type" value={filters.type} onChange={updateFilter} placeholder="Xe 7 chỗ, xe 16 chỗ..." />
        </label>

        <label>
          <span>Giá/ngày từ</span>
          <input name="minPrice" type="number" min="0" value={filters.minPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Giá/ngày đến</span>
          <input name="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Số ngày thuê</span>
          <input name="days" type="number" min="1" value={filters.days} onChange={updateFilter} />
        </label>

        <label>
          <span>Sắp xếp</span>
          <select name="sort" value={filters.sort} onChange={updateFilter}>
            <option value="">Mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="seats_asc">Số chỗ tăng dần</option>
          </select>
        </label>

        <button type="button" onClick={resetFilters}>Xóa lọc</button>
      </form>

      <form className="vehicle-consult-panel" onSubmit={submitConsultRequest}>
        <div>
          <h3>Yêu cầu tư vấn thuê xe</h3>
          <p>Gửi thông tin nhu cầu, VietExplore sẽ liên hệ tư vấn lịch trình và báo giá phù hợp.</p>
        </div>

        <label>
          <span>Họ tên</span>
          <input name="fullName" value={consultForm.fullName} onChange={updateConsultForm} placeholder="Nguyễn Văn A" />
        </label>

        <label>
          <span>Email hoặc số điện thoại</span>
          <input name="contact" value={consultForm.contact} onChange={updateConsultForm} placeholder="03328623316" />
        </label>

        <label className="vehicle-consult-content">
          <span>Nội dung tư vấn</span>
          <textarea
            name="content"
            rows="3"
            value={consultForm.content}
            onChange={updateConsultForm}
            placeholder="Tôi cần thuê xe 7 chỗ đi Đà Lạt trong 3 ngày..."
          ></textarea>
        </label>

        <button type="submit" disabled={isConsulting}>{isConsulting ? "Đang gửi..." : "Gửi tư vấn"}</button>
      </form>

      {message && <p className={`tour-message ${messageType}`}>{message}</p>}
      {isLoading && <p className="tour-message">Đang tải danh sách xe...</p>}

      {!isLoading && (
        <div className="tour-api-grid">
          {visibleVehicles.map((vehicle, index) => {
            const vehicleImage = getVehicleImage(vehicle, index);
            const totalPrice = Number(vehicle.price_per_day || 0) * rentalDays;

            return (
              <article className="tour-api-card" key={vehicle.id}>
                <img src={vehicleImage} alt={vehicle.vehicle_type} onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }} />
                <div className="tour-api-content">
                  <div className="tour-api-meta">
                    <span>{vehicle.vehicle_type}</span>
                    <small>{vehicle.seats} chỗ</small>
                  </div>
                  <h3>{vehicle.vehicle_type}</h3>
                  <p>{vehicle.description}</p>
                  <div className="tour-api-price">
                    <strong>{formatCurrency(vehicle.price_per_day)}</strong>
                    <small>/ ngày</small>
                  </div>
                  <div className="tour-api-rating">
                    <span>{rentalDays} ngày</span>
                    <small>Tổng: {formatCurrency(totalPrice)}</small>
                  </div>
                  <div className="tour-api-actions">
                    <button type="button" className="secondary-action" onClick={() => {
                      setConsultForm((current) => ({
                        ...current,
                        content: `Tôi muốn tư vấn ${vehicle.vehicle_type} ${vehicle.seats} chỗ trong ${rentalDays} ngày.`
                      }));
                    }}>
                      Tư vấn
                    </button>
                    <button type="button" className="primary-action" onClick={() => openBookingForm(vehicle, vehicleImage)}>
                      Thêm vào giỏ
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {visibleVehicles.length === 0 && <p className="tour-empty">Không tìm thấy xe phù hợp.</p>}
        </div>
      )}

      {bookingVehicle && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="vehicle-booking-title">
          <form className="tour-booking-modal" onSubmit={addVehicleToCart}>
            <button type="button" className="tour-detail-close" onClick={() => setBookingVehicle(null)} aria-label="Đóng">
              ×
            </button>

            <div className="tour-booking-summary">
              <img
                src={bookingVehicle.displayImage || getVehicleImage(bookingVehicle)}
                alt={bookingVehicle.vehicle_type}
                onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
              />
              <div>
                <span>Đặt thuê xe</span>
                <h3 id="vehicle-booking-title">{bookingVehicle.vehicle_type}</h3>
                <p>{bookingVehicle.seats} chỗ</p>
                <strong>{formatCurrency(bookingVehicle.price_per_day)}/ngày</strong>
              </div>
            </div>

            <div className="tour-booking-fields">
              <label>
                <span>Điểm đón</span>
                <input
                  name="vehicle_pickup_point"
                  value={bookingForm.vehicle_pickup_point}
                  onChange={updateBookingForm}
                  placeholder="Sân bay Đà Nẵng"
                  required
                />
              </label>

              <label>
                <span>Điểm trả</span>
                <input
                  name="dropoff_point"
                  value={bookingForm.dropoff_point}
                  onChange={updateBookingForm}
                  placeholder="Hội An"
                  required
                />
              </label>

              <label>
                <span>Ngày thuê</span>
                <input
                  type="date"
                  name="rental_date"
                  value={bookingForm.rental_date}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Số ngày thuê</span>
                <input
                  type="number"
                  name="rental_days"
                  min="1"
                  value={bookingForm.rental_days}
                  onChange={updateBookingForm}
                  required
                />
              </label>

              <label>
                <span>Loại xe</span>
                <input
                  name="vehicle_type_detail"
                  value={bookingForm.vehicle_type_detail}
                  onChange={updateBookingForm}
                  placeholder="Xe 7 chỗ"
                  required
                />
              </label>
            </div>

            <div className="tour-booking-total">
              <span>Tạm tính</span>
              <strong>{formatCurrency(Number(bookingVehicle.price_per_day) * getRentalDays(bookingForm.rental_days))}</strong>
            </div>

            <button type="submit" className="tour-booking-submit">
              Thêm xe vào giỏ
            </button>
          </form>
        </div>
      )}
    </section>
  );
}

export default VehicleExplorer;
