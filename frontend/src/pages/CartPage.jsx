import { useEffect, useMemo, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import { clearCartItems, getCartItems, removeCartItem, updateCartItemQuantity } from "../services/cartService.js";
import { createOrderFromCart, getMyOrders } from "../services/orderService.js";
import { getItemDisplayImage, getTourSlideImage } from "../utils/tourImages.js";

const menuItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

const itemTypeLabels = {
  tour: "Tour",
  hotel: "Khách sạn",
  vehicle: "Thuê xe",
  product: "Sản phẩm",
  flight: "Vé máy bay",
  visa: "Visa"
};

const orderStatusLabels = {
  pending: "Chờ xác nhận",
  awaiting_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  completed: "Hoàn thành"
};

const cartItemGroups = [
  { key: "tour", title: "Tour du lịch", emptyText: "Chưa có tour du lịch nào trong giỏ." },
  { key: "hotel", title: "Khách sạn", emptyText: "Chưa có khách sạn nào trong giỏ." },
  { key: "vehicle", title: "Thuê xe", emptyText: "Chưa có dịch vụ thuê xe nào trong giỏ." },
  { key: "product", title: "Sản phẩm shop", emptyText: "Chưa có sản phẩm shop nào trong giỏ." }
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "Chưa chọn";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(new Date(value));
};

const getHotelSubtotal = (item) =>
  Number(item.price || 0) * Number(item.nights || 0) * Number(item.rooms || 1);

const getVehicleSubtotal = (item) =>
  Number(item.price || 0) * Number(item.rental_days || item.quantity || 0);

const getProductSubtotal = (item) =>
  Number(item.price || 0) * Number(item.quantity || 0);

function CartPage({
  user,
  token,
  onLogout,
  onRequestAuth,
  onAccount,
  onBackHome,
  onTourPage,
  onHotelPage,
  onVehiclePage,
  onShopPage,
  onNewsPage,
  onFeedbackPage,
  onCheckoutPage,
  onCartOpen
}) {
  const [activeTab, setActiveTab] = useState("cart");
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isLoading, setIsLoading] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [activeItemType, setActiveItemType] = useState("all");

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
    [cartItems]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
    [cartItems]
  );

  const cartItemsByType = useMemo(
    () =>
      cartItemGroups.reduce((groups, group) => {
        groups[group.key] = cartItems.filter((item) => item.item_type === group.key);
        return groups;
      }, {}),
    [cartItems]
  );

  const visibleCartGroups = useMemo(
    () => cartItemGroups.filter((group) => activeItemType === "all" || activeItemType === group.key),
    [activeItemType]
  );

  const getGroupTotal = (items) =>
    items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

  const getGroupQuantity = (items) =>
    items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  const loadCartAndOrders = async () => {
    if (!token) return;

    setIsLoading(true);
    setMessage("");

    try {
      const [cartData, orderData] = await Promise.all([getCartItems(token), getMyOrders(token)]);
      setCartItems(Array.isArray(cartData) ? cartData : []);
      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCartAndOrders();
  }, [token]);

  const handleMenuClick = (event, item) => {
    event.preventDefault();

    if (item === "Tour") return onTourPage?.();
    if (item === "Khách sạn") return onHotelPage?.();
    if (item === "Thuê xe") return onVehiclePage?.();
    if (item === "Shop du lịch") return onShopPage?.();
    if (item === "Tin & sự kiện") return onNewsPage?.();

    return onBackHome?.();
  };

  const updateQuantity = async (item, quantity) => {
    try {
      await updateCartItemQuantity(token, item.id, quantity);
      await loadCartAndOrders();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const removeItem = async (item) => {
    try {
      await removeCartItem(token, item.id);
      setMessageType("success");
      setMessage("Đã xóa dịch vụ khỏi giỏ hàng.");
      await loadCartAndOrders();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const clearAllItems = async () => {
    if (cartItems.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng không?")) return;

    try {
      await clearCartItems(token);
      setMessageType("success");
      setMessage("Đã xóa toàn bộ giỏ hàng.");
      await loadCartAndOrders();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const checkout = async () => {
    if (cartItems.length === 0) {
      setMessageType("error");
      setMessage("Giỏ hàng đang trống.");
      return;
    }

    setIsOrdering(true);
    setMessage("");

    try {
      await createOrderFromCart(token, {
        customer_name: user?.full_name || user?.email,
        customer_phone: user?.phone || "",
        customer_email: user?.email || "",
        note: "Đặt dịch vụ từ website VietExplore"
      });

      setMessageType("success");
      setMessage("Đặt dịch vụ thành công. Đơn hàng đã được lưu.");
      setActiveTab("orders");
      await loadCartAndOrders();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="site-frame">
        <header className="top-bar">
          <div className="hotline">
            <span>Hotline:</span>
            <strong>(+84)3328623316</strong>
            <span className="chevron">⌄</span>
          </div>

          <label className="search-box" aria-label="Tìm kiếm VietExplore">
            <span className="search-icon">⌕</span>
            <input placeholder="Bạn muốn tìm dịch vụ nào?" />
          </label>

          <div className="quick-actions">
            <button type="button" onClick={onFeedbackPage}>▤ Phiếu góp ý</button>
            <AccountButton user={user} onAccount={onAccount} onLogout={onLogout} onRequestAuth={onRequestAuth} />
            <button type="button" className="cart" aria-label="Giỏ hàng" onClick={onCartOpen}>
              🛒
              {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
            </button>
          </div>
        </header>

        <nav className="nav-bar" aria-label="Điều hướng giỏ hàng">
          <button type="button" className="logo account-logo-button" onClick={onBackHome} aria-label="VietExplore">
            <img className="logo-mark" src={cloverLogo} alt="" aria-hidden="true" />
            <span>
              <strong>VietExplore</strong>
              <small>Travel website</small>
            </span>
          </button>

          <div className="nav-links">
            {menuItems.map((item) => (
              <a href="#" key={item} onClick={(event) => handleMenuClick(event, item)}>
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

        <div className="account-breadcrumb">Trang Chủ &gt; Giỏ hàng</div>

        <section className="cart-page-section">
          <div className="section-heading">
            <h2>Giỏ hàng của tôi</h2>
            <span>Quản lý dịch vụ đã thêm và đặt hàng qua VietExplore</span>
          </div>

          {!token ? (
            <div className="cart-page-login">
              <h3>Bạn cần đăng nhập để xem giỏ hàng</h3>
              <p>Sau khi đăng nhập, bạn có thể xem tour, khách sạn, thuê xe và sản phẩm đã thêm.</p>
              <button type="button" onClick={() => onRequestAuth?.("login")}>Đăng nhập</button>
            </div>
          ) : (
            <>
              <div className="cart-tabs cart-page-tabs">
                <button type="button" className={activeTab === "cart" ? "active" : ""} onClick={() => setActiveTab("cart")}>
                  Dịch vụ trong giỏ
                </button>
                <button type="button" className={activeTab === "orders" ? "active" : ""} onClick={() => setActiveTab("orders")}>
                  Đơn đã đặt
                </button>
              </div>

              {message && <p className={`cart-message ${messageType}`}>{message}</p>}
              {isLoading && <p className="cart-message">Đang tải dữ liệu...</p>}

              {activeTab === "cart" && (
                <>
                  <div className="cart-type-tabs" aria-label="Lọc loại item trong giỏ hàng">
                    <button
                      type="button"
                      className={activeItemType === "all" ? "active" : ""}
                      onClick={() => setActiveItemType("all")}
                    >
                      <span>Tất cả</span>
                      <strong>{cartCount}</strong>
                    </button>

                    {cartItemGroups.map((group) => {
                      const items = cartItemsByType[group.key] || [];

                      return (
                        <button
                          type="button"
                          className={activeItemType === group.key ? "active" : ""}
                          onClick={() => setActiveItemType(group.key)}
                          key={group.key}
                        >
                          <span>{group.title}</span>
                          <strong>{getGroupQuantity(items)}</strong>
                        </button>
                      );
                    })}
                  </div>

                  <div className="cart-page-layout">
                    <section className="cart-page-panel cart-page-items cart-grouped-list">
                      {visibleCartGroups.map((group) => {
                        const items = cartItemsByType[group.key] || [];

                        return (
                          <section className="cart-item-group" key={group.key}>
                            <header className="cart-item-group-header">
                              <div>
                                <span>{group.title}</span>
                                <h3>{getGroupQuantity(items)} item</h3>
                              </div>
                              <strong>{formatCurrency(getGroupTotal(items))}</strong>
                            </header>

                            {items.length === 0 ? (
                              <p className="cart-empty">{group.emptyText}</p>
                            ) : (
                              <div className="cart-item-group-list">
                                {items.map((item) => (
                                  <article className="cart-item cart-page-item" key={item.id}>
                                    <img
                                      src={getItemDisplayImage(item)}
                                      alt={item.title}
                                      onError={(event) => { event.currentTarget.src = getTourSlideImage(1); }}
                                    />
                                    <div>
                                      <span className="cart-item-type">{itemTypeLabels[item.item_type] || item.item_type}</span>
                                      <h3>{item.title}</h3>
                                      {item.item_type === "tour" ? (
                                        <>
                                          <div className="cart-tour-details">
                                            <p><span>Ngày khởi hành:</span> {formatDate(item.departure_date)}</p>
                                            <p><span>Người lớn:</span> {item.adults || 1}</p>
                                            <p><span>Trẻ em:</span> {item.children || 0}</p>
                                            {item.pickup_point && <p><span>Điểm đón:</span> {item.pickup_point}</p>}
                                            {item.item_note && <p><span>Ghi chú:</span> {item.item_note}</p>}
                                          </div>
                                          <div className="cart-tour-price">
                                            <p>Giá: <strong>{formatCurrency(item.price)}/người</strong></p>
                                            <p>Tạm tính: <strong>{formatCurrency(Number(item.price) * Number(item.quantity))}</strong></p>
                                          </div>
                                          <div className="cart-quantity">
                                            <span>Tổng khách: {item.quantity}</span>
                                            <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                                          </div>
                                        </>
                                      ) : item.item_type === "hotel" ? (
                                        <>
                                          <div className="cart-tour-details">
                                            <p><span>Nhận phòng:</span> {formatDate(item.check_in_date)}</p>
                                            <p><span>Trả phòng:</span> {formatDate(item.check_out_date)}</p>
                                            <p><span>Số phòng:</span> {item.rooms || 1}</p>
                                            <p><span>Số khách:</span> {item.guests || 1}</p>
                                            <p><span>Số đêm:</span> {item.nights || 1}</p>
                                          </div>
                                          <div className="cart-tour-price">
                                            <p>Giá: <strong>{formatCurrency(item.price)}/đêm</strong></p>
                                            <p>Tạm tính: <strong>{formatCurrency(getHotelSubtotal(item))}</strong></p>
                                          </div>
                                          <div className="cart-quantity">
                                            <span>{item.rooms || 1} phòng / {item.guests || 1} khách</span>
                                            <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                                          </div>
                                        </>
                                      ) : item.item_type === "vehicle" ? (
                                        <>
                                          <div className="cart-tour-details">
                                            <p><span>Điểm đón:</span> {item.vehicle_pickup_point || "Chưa cập nhật"}</p>
                                            <p><span>Điểm trả:</span> {item.dropoff_point || "Chưa cập nhật"}</p>
                                            <p><span>Ngày thuê:</span> {formatDate(item.rental_date)}</p>
                                            <p><span>Số ngày:</span> {item.rental_days || item.quantity || 1}</p>
                                            <p><span>Loại xe:</span> {item.vehicle_type_detail || item.title}</p>
                                          </div>
                                          <div className="cart-tour-price">
                                            <p>Giá: <strong>{formatCurrency(item.price)}/ngày</strong></p>
                                            <p>Tạm tính: <strong>{formatCurrency(getVehicleSubtotal(item))}</strong></p>
                                          </div>
                                          <div className="cart-quantity">
                                            <span>{item.rental_days || item.quantity || 1} ngày thuê</span>
                                            <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                                          </div>
                                        </>
                                      ) : item.item_type === "product" ? (
                                        <>
                                          <div className="cart-tour-details">
                                            <p><span>Số lượng:</span> {item.quantity}</p>
                                            <p><span>Giá:</span> {formatCurrency(item.price)}</p>
                                            <p><span>Tồn kho:</span> {item.product_stock ?? "Chưa cập nhật"}</p>
                                          </div>
                                          <div className="cart-tour-price">
                                            <p>Tạm tính: <strong>{formatCurrency(getProductSubtotal(item))}</strong></p>
                                          </div>
                                          <div className="cart-quantity">
                                            <button type="button" onClick={() => updateQuantity(item, Math.max(1, Number(item.quantity) - 1))}>-</button>
                                            <span>{item.quantity}</span>
                                            <button
                                              type="button"
                                              onClick={() => updateQuantity(item, Number(item.quantity) + 1)}
                                              disabled={item.product_stock !== null && Number(item.quantity) >= Number(item.product_stock)}
                                            >
                                              +
                                            </button>
                                            <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                                          </div>
                                        </>
                                      ) : (
                                        <>
                                          <strong>{formatCurrency(item.price)}</strong>
                                          <div className="cart-quantity">
                                            <button type="button" onClick={() => updateQuantity(item, Math.max(1, Number(item.quantity) - 1))}>-</button>
                                            <span>{item.quantity}</span>
                                            <button type="button" onClick={() => updateQuantity(item, Number(item.quantity) + 1)}>+</button>
                                            <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                                          </div>
                                        </>
                                      )}
                                    </div>
                                  </article>
                                ))}
                              </div>
                            )}
                          </section>
                        );
                      })}
                    </section>

                    <aside className="cart-page-panel cart-summary cart-page-summary">
                      <span>Tổng tiền</span>
                      <strong>{formatCurrency(cartTotal)}</strong>

                      <div className="cart-summary-types">
                        {cartItemGroups.map((group) => {
                          const items = cartItemsByType[group.key] || [];

                          return (
                            <div key={group.key}>
                              <span>{group.title}</span>
                              <b>{getGroupQuantity(items)} item</b>
                            </div>
                          );
                        })}
                      </div>

                      <button type="button" className="cart-clear-button" onClick={clearAllItems} disabled={cartItems.length === 0}>
                        Xóa toàn bộ giỏ
                      </button>
                      <button type="button" onClick={onCheckoutPage} disabled={cartItems.length === 0}>
                        Thanh toán
                      </button>
                    </aside>
                  </div>
                </>
              )}

              {activeTab === "orders" && (
                <section className="cart-page-panel cart-orders">
                  {orders.map((order) => (
                    <article className="cart-order-card" key={order.id}>
                      <div className="cart-order-heading">
                        <strong>Đơn #{order.id}</strong>
                        <span>{orderStatusLabels[order.status] || order.status}</span>
                      </div>
                      {order.booking_code && (
                        <p className="cart-booking-code">Mã xác nhận: <strong>{order.booking_code}</strong></p>
                      )}
                      <p>Tổng tiền: {formatCurrency(order.total_amount)}</p>
                      {(order.items || []).map((item) => (
                        <div className="cart-order-item" key={item.id}>
                          <span>
                            {item.title}
                            {item.service_code && (
                              <small className="cart-order-tour-meta">Mã dịch vụ: {item.service_code}</small>
                            )}
                            {item.item_type === "tour" && (
                              <small className="cart-order-tour-meta">
                                {formatDate(item.departure_date)} - Người lớn: {item.adults || 1} - Trẻ em: {item.children || 0}
                              </small>
                            )}
                            {item.item_type === "hotel" && (
                              <small className="cart-order-tour-meta">
                                {formatDate(item.check_in_date)} - {formatDate(item.check_out_date)} - {item.rooms || 1} phòng - {item.guests || 1} khách
                              </small>
                            )}
                            {item.item_type === "vehicle" && (
                              <small className="cart-order-tour-meta">
                                {formatDate(item.rental_date)} - {item.rental_days || item.quantity || 1} ngày - {item.vehicle_pickup_point} đến {item.dropoff_point}
                              </small>
                            )}
                            {item.item_type === "product" && (
                              <small className="cart-order-tour-meta">
                                Số lượng: {item.quantity} - Tồn kho lúc đặt: {item.product_stock ?? "Chưa cập nhật"}
                              </small>
                            )}
                          </span>
                          <small>x{item.quantity}</small>
                        </div>
                      ))}
                    </article>
                  ))}

                  {orders.length === 0 && <p className="cart-empty">Bạn chưa có đơn dịch vụ nào.</p>}
                </section>
              )}
            </>
          )}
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

export default CartPage;
