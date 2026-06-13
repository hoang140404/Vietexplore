import { useEffect, useMemo, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import { getCartItems } from "../services/cartService.js";
import { confirmBankTransferOrder, createOrderFromCart } from "../services/orderService.js";
import { getItemDisplayImage, getTourSlideImage } from "../utils/tourImages.js";

const menuItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const bankTransferInfo = {
  bankCode: "BIDV",
  bankName: "BIDV",
  accountNumber: "8894196112",
  accountName: "NGUYEN VU HOANG"
};

const getTransferContent = (orderId) => `VEORDER${orderId}`;

const getQrUrl = (order) => {
  const amount = Math.round(Number(order?.total_amount || 0));
  const content = encodeURIComponent(getTransferContent(order?.id));
  const accountName = encodeURIComponent(bankTransferInfo.accountName);

  return `https://img.vietqr.io/image/${bankTransferInfo.bankCode}-${bankTransferInfo.accountNumber}-compact2.png?amount=${amount}&addInfo=${content}&accountName=${accountName}`;
};

function CheckoutPage({
  user,
  token,
  onLogout,
  onRequestAuth,
  onAccount,
  onBackHome,
  onCartPage,
  onCartOpen,
  cartCount = 0,
  onOrderSuccess,
  onTourPage,
  onHotelPage,
  onVehiclePage,
  onShopPage,
  onNewsPage,
  onFeedbackPage
}) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    customer_name: user?.full_name || "",
    customer_phone: user?.phone || "",
    customer_email: user?.email || "",
    payment_method: "cash",
    note: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);
  const [isConfirmingTransfer, setIsConfirmingTransfer] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const total = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
    [items]
  );
  const displayTotal = createdOrder ? Number(createdOrder.total_amount || 0) : total;

  useEffect(() => {
    const loadItems = async () => {
      if (!token) return;

      setIsLoading(true);
      setMessage("");

      try {
        const data = await getCartItems(token);
        setItems(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessageType("error");
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, [token]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleMenuClick = (event, item) => {
    event.preventDefault();

    if (item === "Tour") return onTourPage?.();
    if (item === "Khách sạn") return onHotelPage?.();
    if (item === "Thuê xe") return onVehiclePage?.();
    if (item === "Shop du lịch") return onShopPage?.();
    if (item === "Tin & sự kiện") return onNewsPage?.();

    return onBackHome?.();
  };

  const confirmOrder = async (event) => {
    event.preventDefault();

    if (items.length === 0) {
      setMessageType("error");
      setMessage("Giỏ hàng đang trống.");
      return;
    }

    setIsOrdering(true);
    setMessage("");

    try {
      const order = await createOrderFromCart(token, form);
      setCreatedOrder(order);
      setMessageType("success");
      setMessage("Đặt hàng thành công. Đơn hàng đã được lưu.");
      setMessage(
        form.payment_method === "bank_transfer"
          ? "Đơn hàng đã được tạo. Vui lòng chuyển khoản theo thông tin bên dưới."
          : "Đặt hàng thành công. Đơn hàng đang chờ admin xác nhận."
      );
      setItems([]);
      onOrderSuccess?.();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsOrdering(false);
    }
  };

  const confirmTransfer = async () => {
    if (!createdOrder?.id) return;

    setIsConfirmingTransfer(true);
    setMessage("");

    try {
      const order = await confirmBankTransferOrder(token, createdOrder.id);
      setCreatedOrder(order);
      setMessageType("success");
      setMessage("Đã ghi nhận chuyển khoản. Đơn hàng đang chờ admin xác nhận.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsConfirmingTransfer(false);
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

        <nav className="nav-bar" aria-label="Điều hướng thanh toán">
          <button type="button" className="logo account-logo-button" onClick={onBackHome} aria-label="VietExplore">
            <img className="logo-mark" src={cloverLogo} alt="" aria-hidden="true" />
            <span>
              <strong>VietExplore</strong>
              <small>Travel website</small>
            </span>
          </button>

          <div className="nav-links">
            {menuItems.map((item) => (
              <a href="#" key={item} onClick={(event) => handleMenuClick(event, item)}>{item}</a>
            ))}
          </div>

          <button className="menu-button" type="button" aria-label="Mở menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        <div className="account-breadcrumb">Trang Chủ &gt; Thanh toán</div>

        <section className="checkout-page-section">
          <div className="section-heading">
            <h2>Xác nhận đặt hàng</h2>
            <span>Kiểm tra thông tin trước khi gửi đơn cho VietExplore</span>
          </div>

          {!token ? (
            <div className="cart-page-login">
              <h3>Bạn cần đăng nhập để thanh toán</h3>
              <button type="button" onClick={() => onRequestAuth?.("login")}>Đăng nhập</button>
            </div>
          ) : (
            <form className="checkout-layout" onSubmit={confirmOrder}>
              <section className="checkout-panel">
                <h3>Thông tin khách hàng</h3>
                <label>
                  <span>Họ tên</span>
                  <input name="customer_name" value={form.customer_name} onChange={updateForm} required />
                </label>
                <label>
                  <span>Số điện thoại</span>
                  <input name="customer_phone" value={form.customer_phone} onChange={updateForm} required />
                </label>
                <label>
                  <span>Email</span>
                  <input name="customer_email" type="email" value={form.customer_email} onChange={updateForm} required />
                </label>
                <label>
                  <span>Ghi chú</span>
                  <textarea name="note" rows="4" value={form.note} onChange={updateForm} placeholder="Tôi muốn tư vấn thêm..." />
                </label>
              </section>

              <section className="checkout-panel checkout-payment-panel">
                <h3>Phương thức thanh toán</h3>
                <div className="checkout-payment-options">
                  <label className={form.payment_method === "cash" ? "active" : ""}>
                    <input
                      type="radio"
                      name="payment_method"
                      value="cash"
                      checked={form.payment_method === "cash"}
                      onChange={updateForm}
                    />
                    <span>
                      <strong>Tiền mặt</strong>
                      <small>Đặt hàng thành công, chờ admin xác nhận và tư vấn liên hệ.</small>
                    </span>
                  </label>
                  <label className={form.payment_method === "bank_transfer" ? "active" : ""}>
                    <input
                      type="radio"
                      name="payment_method"
                      value="bank_transfer"
                      checked={form.payment_method === "bank_transfer"}
                      onChange={updateForm}
                    />
                    <span>
                      <strong>Chuyển khoản QR</strong>
                      <small>Tạo đơn hàng, quét QR chuyển khoản rồi bấm xác nhận đã chuyển.</small>
                    </span>
                  </label>
                </div>
              </section>

              <aside className="checkout-panel checkout-summary">
                <h3>Dịch vụ đã chọn</h3>
                {isLoading && <p className="cart-message">Đang tải giỏ hàng...</p>}
                {!isLoading && items.length === 0 && <p className="cart-empty">Giỏ hàng đang trống.</p>}
                {items.map((item) => (
                  <article className="checkout-item" key={item.id}>
                    <img
                      src={getItemDisplayImage(item)}
                      alt={item.title}
                      onError={(event) => { event.currentTarget.src = getTourSlideImage(1); }}
                    />
                    <span>{item.title}</span>
                    <small>x{item.quantity}</small>
                    <strong>{formatCurrency(Number(item.price || 0) * Number(item.quantity || 0))}</strong>
                  </article>
                ))}

                <div className="checkout-total">
                  <span>Tổng tiền</span>
                  <strong>{formatCurrency(displayTotal)}</strong>
                </div>

                {createdOrder?.payment_method === "bank_transfer" && (
                  <div className="checkout-bank-box">
                    <h4>Thông tin chuyển khoản</h4>
                    <img src={getQrUrl(createdOrder)} alt="Mã QR chuyển khoản VietExplore" />
                    <dl>
                      <div>
                        <dt>Ngân hàng</dt>
                        <dd>{bankTransferInfo.bankName}</dd>
                      </div>
                      <div>
                        <dt>Số tài khoản</dt>
                        <dd>{bankTransferInfo.accountNumber}</dd>
                      </div>
                      <div>
                        <dt>Chủ tài khoản</dt>
                        <dd>{bankTransferInfo.accountName}</dd>
                      </div>
                      <div>
                        <dt>Nội dung</dt>
                        <dd>{getTransferContent(createdOrder.id)}</dd>
                      </div>
                      <div>
                        <dt>Số tiền</dt>
                        <dd>{formatCurrency(createdOrder.total_amount)}</dd>
                      </div>
                    </dl>

                    {createdOrder.status === "awaiting_payment" ? (
                      <button
                        type="button"
                        className="checkout-transfer-confirm"
                        onClick={confirmTransfer}
                        disabled={isConfirmingTransfer}
                      >
                        {isConfirmingTransfer ? "Đang ghi nhận..." : "Tôi đã chuyển khoản"}
                      </button>
                    ) : (
                      <p className="checkout-transfer-done">Đã ghi nhận chuyển khoản, đơn hàng đang chờ admin xác nhận.</p>
                    )}
                  </div>
                )}

                {message && <p className={`cart-message ${messageType}`}>{message}</p>}

                <div className="checkout-actions">
                  <button type="button" className="secondary-action" onClick={onCartPage}>Quay lại giỏ</button>
                  <button type="submit" className="primary-action" disabled={isOrdering || items.length === 0}>
                    {isOrdering ? "Đang đặt..." : "Xác nhận đặt hàng"}
                  </button>
                </div>
              </aside>
            </form>
          )}
        </section>
      </section>
    </main>
  );
}

export default CheckoutPage;
