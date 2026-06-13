import { useEffect, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import { changeUserPassword, updateUserProfile } from "../services/authService.js";
import { getMyOrders } from "../services/orderService.js";

const accountMenuItems = [
  { key: "profile", label: "Hồ sơ cá nhân", icon: "●" },
  { key: "orders", label: "Đơn hàng của tôi", icon: "□" },
  { key: "passengers", label: "Hành khách đi cùng", icon: "◆" },
  { key: "reviews", label: "Đánh giá chuyến đi", icon: "▣" },
  { key: "favorites", label: "Danh sách yêu thích", icon: "♥" },
  { key: "password", label: "Đổi mật khẩu", icon: "▦" }
];

const navItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

const getInitials = (name = "") => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "VE";
  return words.slice(-2).map((word) => word[0]).join("").toUpperCase();
};

const getProfileStorageKey = (email = "") => `vietexplore_profile_${email}`;

const getStoredProfile = (email = "") => {
  try {
    return JSON.parse(localStorage.getItem(getProfileStorageKey(email))) || {};
  } catch {
    return {};
  }
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const formatOrderDate = (value) => {
  if (!value) return "Chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
};

const formatShortDate = (value) => {
  if (!value) return "Chưa chọn";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
};

const orderStatusLabels = {
  pending: "Chờ xác nhận",
  awaiting_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  completed: "Hoàn thành"
};

const orderItemTypeLabels = {
  tour: "Tour",
  hotel: "Khách sạn",
  vehicle: "Thuê xe",
  product: "Sản phẩm",
  flight: "Vé máy bay",
  visa: "Visa"
};

function AccountPage({ user, token, onBackHome, onLogout, onUserUpdate, onFeedbackPage, onCartPage, cartCount = 0 }) {
  const storedProfile = getStoredProfile(user?.email);
  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile] = useState({
    email: user?.email || "",
    familyName: storedProfile.familyName || "",
    fullName: storedProfile.fullName || user?.full_name || "",
    phone: storedProfile.phone || user?.phone || "",
    birthday: storedProfile.birthday || "",
    nationality: storedProfile.nationality || "",
    address: storedProfile.address || user?.address || ""
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isSaving, setIsSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      if (activeSection !== "orders") return;

      setIsLoadingOrders(true);
      setOrderMessage("");

      try {
        const data = await getMyOrders(token);
        const orderList = Array.isArray(data) ? data : [];
        setOrders(orderList);
        setSelectedOrderId((current) => current || orderList[0]?.id || null);
      } catch (error) {
        setOrderMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoadingOrders(false);
      }
    };

    loadOrders();
  }, [activeSection, token]);

  const updateProfile = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const updatePasswordForm = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
  };

  const showMessage = (type, text) => {
    setMessageType(type);
    setMessage(text);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      const fullNameForDatabase = [profile.familyName, profile.fullName].filter(Boolean).join(" ").trim() || profile.email;
      const updatedUser = await updateUserProfile(token, {
        full_name: fullNameForDatabase,
        phone: profile.phone,
        address: profile.address,
        avatar: user?.avatar || null
      });

      const profileToSave = {
        ...profile,
        email: user?.email || profile.email
      };
      const sessionUser = {
        ...user,
        ...updatedUser
      };

      localStorage.setItem(getProfileStorageKey(profileToSave.email), JSON.stringify(profileToSave));
      localStorage.setItem("user", JSON.stringify(sessionUser));
      onUserUpdate?.(sessionUser);
      showMessage("success", "Đã lưu thông tin hồ sơ.");
    } catch (error) {
      showMessage("error", error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        showMessage("error", "Mật khẩu mới và xác nhận mật khẩu không khớp.");
        return;
      }

      await changeUserPassword(token, {
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      showMessage("success", "Đổi mật khẩu thành công.");
    } catch (error) {
      showMessage("error", error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const renderProfileForm = () => (
    <>
      <h1>Tài khoản</h1>

      <form className="account-profile-form" onSubmit={saveProfile}>
        <div className="account-form-row account-email-row">
          <label>
            <span>Email</span>
            <input name="email" value={profile.email} readOnly />
          </label>
        </div>

        <div className="account-form-row two-one">
          <label>
            <span>Họ</span>
            <input name="familyName" value={profile.familyName} onChange={updateProfile} placeholder="Nhập họ" />
          </label>

          <label>
            <span>Tên đệm và tên</span>
            <input name="fullName" value={profile.fullName} onChange={updateProfile} placeholder="Nhập tên đệm và tên" />
          </label>

          <label>
            <span>Số điện thoại</span>
            <input name="phone" value={profile.phone} onChange={updateProfile} placeholder="Nhập số điện thoại" />
          </label>
        </div>

        <div className="account-form-row two-columns">
          <label>
            <span>Ngày sinh</span>
            <input name="birthday" value={profile.birthday} onChange={updateProfile} placeholder="dd/mm/YYYY" />
          </label>

          <label>
            <span>Quốc tịch</span>
            <select name="nationality" value={profile.nationality} onChange={updateProfile}>
              <option value="">Chọn quốc tịch</option>
              <option value="Việt Nam">Việt Nam</option>
              <option value="Hàn Quốc">Hàn Quốc</option>
              <option value="Nhật Bản">Nhật Bản</option>
              <option value="Khác">Khác</option>
            </select>
          </label>
        </div>

        <label className="account-address">
          <span>Địa chỉ</span>
          <input name="address" value={profile.address} onChange={updateProfile} placeholder="Nhập địa chỉ" />
        </label>

        {message && activeSection === "profile" && <p className={`account-save-message ${messageType}`}>{message}</p>}

        <button type="submit" className="account-save-button" disabled={isSaving}>
          {isSaving ? "Đang lưu..." : "▣ Lưu"}
        </button>
      </form>
    </>
  );

  const renderPasswordForm = () => (
    <>
      <h1>Đổi mật khẩu</h1>

      <form className="account-profile-form account-password-form" onSubmit={savePassword}>
        <div className="account-form-row account-email-row">
          <label>
            <span>Mật khẩu hiện tại</span>
            <input
              name="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={updatePasswordForm}
              placeholder="Nhập mật khẩu hiện tại"
            />
          </label>
        </div>

        <div className="account-form-row two-columns">
          <label>
            <span>Mật khẩu mới</span>
            <input
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={updatePasswordForm}
              placeholder="Tối thiểu 6 ký tự"
            />
          </label>

          <label>
            <span>Nhập lại mật khẩu mới</span>
            <input
              name="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={updatePasswordForm}
              placeholder="Nhập lại mật khẩu mới"
            />
          </label>
        </div>

        {message && activeSection === "password" && <p className={`account-save-message ${messageType}`}>{message}</p>}

        <button type="submit" className="account-save-button" disabled={isSaving}>
          {isSaving ? "Đang lưu..." : "▣ Lưu"}
        </button>
      </form>
    </>
  );

  const renderOrders = () => {
    const selectedOrder = orders.find((order) => order.id === selectedOrderId) || orders[0];

    return (
      <>
        <h1>Đơn hàng của tôi</h1>

        <div className="account-profile-form account-orders-panel">
          {isLoadingOrders && <p className="account-order-message">Đang tải đơn hàng...</p>}
          {orderMessage && <p className="account-order-message error">{orderMessage}</p>}

          {!isLoadingOrders && orders.length === 0 && !orderMessage && (
            <div className="account-orders-empty">
              <p>Bạn chưa có đơn hàng nào.</p>
              <button type="button" onClick={onCartPage}>Đi tới giỏ hàng</button>
            </div>
          )}

          {orders.length > 0 && (
            <div className="account-orders-layout">
              <div className="account-order-list">
                {orders.map((order) => (
                  <button
                    type="button"
                    className={selectedOrder?.id === order.id ? "active" : ""}
                    onClick={() => setSelectedOrderId(order.id)}
                    key={order.id}
                  >
                    <span>
                      <strong>Đơn #{order.id}</strong>
                      {order.booking_code && <small>Mã: {order.booking_code}</small>}
                      <small>{formatOrderDate(order.created_at)}</small>
                    </span>
                    <em>{orderStatusLabels[order.status] || order.status}</em>
                    <b>{formatCurrency(order.total_amount)}</b>
                  </button>
                ))}
              </div>

              {selectedOrder && (
                <div className="account-order-detail">
                  <div className="account-order-detail-head">
                    <div>
                      <span>Chi tiết đơn hàng</span>
                      <h2>Đơn #{selectedOrder.id}</h2>
                    </div>
                    <strong>{orderStatusLabels[selectedOrder.status] || selectedOrder.status}</strong>
                  </div>

                  <div className="account-order-customer">
                    <p><span>Khách hàng</span>{selectedOrder.customer_name || user?.full_name || "Chưa cập nhật"}</p>
                    <p><span>Số điện thoại</span>{selectedOrder.customer_phone || "Chưa cập nhật"}</p>
                    <p><span>Email</span>{selectedOrder.customer_email || user?.email || "Chưa cập nhật"}</p>
                    <p><span>Mã xác nhận</span>{selectedOrder.booking_code || "Chưa cấp mã"}</p>
                    <p><span>Ghi chú</span>{selectedOrder.note || "Không có ghi chú"}</p>
                  </div>

                  <div className="account-order-items">
                    {(selectedOrder.items || []).map((item) => (
                      <article key={item.id}>
                        <div>
                          <span>{orderItemTypeLabels[item.item_type] || item.item_type}</span>
                          <h3>{item.title}</h3>
                          {item.service_code && (
                            <div className="account-order-tour-meta">
                              <p>Mã dịch vụ: {item.service_code}</p>
                            </div>
                          )}
                          {item.item_type === "tour" && (
                            <div className="account-order-tour-meta">
                              <p>Ngày khởi hành: {formatShortDate(item.departure_date)}</p>
                              <p>Người lớn: {item.adults || 1}</p>
                              <p>Trẻ em: {item.children || 0}</p>
                              {item.pickup_point && <p>Điểm đón: {item.pickup_point}</p>}
                              {item.item_note && <p>Ghi chú: {item.item_note}</p>}
                            </div>
                          )}
                          {item.item_type === "hotel" && (
                            <div className="account-order-tour-meta">
                              <p>Nhận phòng: {formatShortDate(item.check_in_date)}</p>
                              <p>Trả phòng: {formatShortDate(item.check_out_date)}</p>
                              <p>Số phòng: {item.rooms || 1}</p>
                              <p>Số khách: {item.guests || 1}</p>
                              <p>Số đêm: {item.nights || 1}</p>
                            </div>
                          )}
                          {item.item_type === "vehicle" && (
                            <div className="account-order-tour-meta">
                              <p>Điểm đón: {item.vehicle_pickup_point || "Chưa cập nhật"}</p>
                              <p>Điểm trả: {item.dropoff_point || "Chưa cập nhật"}</p>
                              <p>Ngày thuê: {formatShortDate(item.rental_date)}</p>
                              <p>Số ngày: {item.rental_days || item.quantity || 1}</p>
                              <p>Loại xe: {item.vehicle_type_detail || item.title}</p>
                            </div>
                          )}
                          {item.item_type === "product" && (
                            <div className="account-order-tour-meta">
                              <p>Số lượng: {item.quantity}</p>
                              <p>Giá: {formatCurrency(item.price)}</p>
                              <p>Tồn kho lúc đặt: {item.product_stock ?? "Chưa cập nhật"}</p>
                            </div>
                          )}
                        </div>
                        <p>x{item.quantity}</p>
                        <strong>{formatCurrency(Number(item.price) * Number(item.quantity))}</strong>
                      </article>
                    ))}
                  </div>

                  <div className="account-order-total">
                    <span>Tổng tiền</span>
                    <strong>{formatCurrency(selectedOrder.total_amount)}</strong>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <main className="account-page page-shell">
      <section className="account-frame site-frame">
        <header className="account-topline">
          <div className="account-topline-inner">
            <div className="hotline">
              <span>Hotline:</span>
              <strong>(+84)3328623316</strong>
            </div>

            <div className="quick-actions account-actions">
              <button type="button" onClick={onFeedbackPage}>▤ Phiếu góp ý</button>
              <AccountButton user={user} onAccount={() => {}} onLogout={onLogout} />
              <button type="button" className="cart" aria-label="Giỏ hàng" onClick={onCartPage}>
                🛒
                {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
              </button>
            </div>
          </div>
        </header>

        <nav className="nav-bar account-main-nav" aria-label="Điều hướng tài khoản">
          <button type="button" className="logo account-logo-button" onClick={onBackHome} aria-label="VietExplore">
            <img className="logo-mark" src={cloverLogo} alt="" aria-hidden="true" />
            <span>
              <strong>VietExplore</strong>
              <small>Travel website</small>
            </span>
          </button>

          <div className="nav-links">
            {navItems.map((item) => (
              <a href="#" key={item} className={item === "Tour" ? "active" : ""}>
                {item}
              </a>
            ))}
          </div>

          <button className="menu-button" type="button" aria-label="Mở menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        <div className="account-breadcrumb">Trang Chủ &gt; Thông Tin Tài Khoản</div>

        <section className="account-content">
          <aside className="account-sidebar">
            <div className="account-user-card">
              <div className="account-avatar">{getInitials(profile.fullName || user?.full_name || profile.email)}</div>
              <div>
                <strong>{profile.email}</strong>
                <span>Thành viên đồng (0)</span>
              </div>
            </div>

            <div className="account-menu-list">
              {accountMenuItems.map((item) => (
                <button
                  type="button"
                  className={activeSection === item.key ? "active" : ""}
                  onClick={() => {
                    setActiveSection(item.key);
                    setMessage("");
                  }}
                  key={item.key}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              ))}

              <button type="button" onClick={onLogout}>
                <span>↪</span>
                Thoát
              </button>
            </div>
          </aside>

          <section className="account-profile">
            {activeSection === "profile" && renderProfileForm()}
            {activeSection === "password" && renderPasswordForm()}
            {activeSection === "orders" && renderOrders()}
            {activeSection !== "profile" && activeSection !== "password" && activeSection !== "orders" && (
              <>
                <h1>{accountMenuItems.find((item) => item.key === activeSection)?.label}</h1>
                <div className="account-profile-form account-empty-panel">
                  <p>Chức năng này sẽ được làm ở bước tiếp theo.</p>
                </div>
              </>
            )}
          </section>
        </section>

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#" className="footer-logo" aria-label="VietExplore">
                <img src={cloverLogo} alt="" aria-hidden="true" />
                <span>
                  <strong>VietExplore</strong>
                  <small>Travel website</small>
                </span>
              </a>
              <p>Công ty du lịch VietExplore chuyên tour trong nước, quốc tế, combo nghỉ dưỡng và dịch vụ uy tín.</p>
            </div>

            <div className="footer-column">
              <h3>Liên hệ</h3>
              <ul>
                <li>Hotline: (+84)3328623316</li>
                <li>Email: contact@vietexplore.com.vn</li>
                <li>Địa chỉ: 144 Kiều Phú, Quốc Oai, TP. Hà Nội</li>
              </ul>
            </div>

            <div className="footer-column">
              <h3>Chính sách</h3>
              <ul>
                <li><a href="#">Chính sách đặt tour</a></li>
                <li><a href="#">Chính sách hoàn hủy</a></li>
                <li><a href="#">Điều khoản thanh toán</a></li>
              </ul>
            </div>

            <div className="footer-column">
              <h3>Kết nối</h3>
              <ul>
                <li>Fanpage Facebook: VietExplore Travel</li>
                <li>Zalo: 03328623316</li>
                <li>Phương thức thanh toán: chuyển khoản, ví điện tử, đặt cọc</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 VietExplore. Bản quyền website thuộc VietExplore Travel.</span>
            <span>Thiết kế cho trải nghiệm đặt tour nhanh, rõ ràng và an toàn.</span>
          </div>
        </footer>
      </section>
    </main>
  );
}

export default AccountPage;
