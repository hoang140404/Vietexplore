import { useEffect, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import { sendFeedback } from "../services/feedbackService.js";

const menuItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

const initialForm = {
  full_name: "",
  email_or_phone: "",
  feedback_type: "Góp ý dịch vụ",
  rating: "5",
  content: ""
};

function FeedbackPage({
  user,
  onLogout,
  onRequestAuth,
  onAccount,
  onBackHome,
  onTourPage,
  onHotelPage,
  onVehiclePage,
  onShopPage,
  onNewsPage,
  onCartPage,
  cartCount = 0
}) {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;

    setForm((current) => ({
      ...current,
      full_name: current.full_name || user.full_name || "",
      email_or_phone: current.email_or_phone || user.phone || user.email || ""
    }));
  }, [user]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitFeedback = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      await sendFeedback({
        full_name: form.full_name.trim(),
        email_or_phone: form.email_or_phone.trim(),
        feedback_type: form.feedback_type,
        rating: Number(form.rating),
        content: form.content.trim()
      });

      setMessageType("success");
      setMessage("Gửi góp ý thành công. Cảm ơn bạn đã chia sẻ với VietExplore.");
      setForm((current) => ({ ...current, content: "" }));
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsSubmitting(false);
    }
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
            <input placeholder="Bạn muốn góp ý về điều gì?" />
          </label>

          <div className="quick-actions">
            <button type="button" className="active-feedback">▤ Phiếu góp ý</button>
            <AccountButton user={user} onAccount={onAccount} onLogout={onLogout} onRequestAuth={onRequestAuth} />
            <button type="button" className="cart" aria-label="Giỏ hàng" onClick={onCartPage}>
              🛒
              {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
            </button>
          </div>
        </header>

        <nav className="nav-bar" aria-label="Điều hướng góp ý">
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

        <div className="account-breadcrumb">Trang Chủ &gt; Phiếu góp ý</div>

        <section className="feedback-page-section">
          <div className="section-heading">
            <h2>Phiếu góp ý khách hàng</h2>
            <span>VietExplore ghi nhận mọi phản hồi để cải thiện dịch vụ</span>
          </div>

          <form className="feedback-form-panel" onSubmit={submitFeedback}>
            <label>
              <span>Họ tên</span>
              <input name="full_name" value={form.full_name} onChange={updateForm} placeholder="Nguyễn Văn A" />
            </label>

            <label>
              <span>Email hoặc số điện thoại</span>
              <input name="email_or_phone" value={form.email_or_phone} onChange={updateForm} placeholder="03328623316 hoặc email" />
            </label>

            <label>
              <span>Loại góp ý</span>
              <select name="feedback_type" value={form.feedback_type} onChange={updateForm}>
                <option>Góp ý dịch vụ</option>
                <option>Khiếu nại</option>
                <option>Tư vấn tour</option>
                <option>Tư vấn khách sạn</option>
                <option>Tư vấn thuê xe</option>
                <option>Khác</option>
              </select>
            </label>

            <label>
              <span>Đánh giá</span>
              <select name="rating" value={form.rating} onChange={updateForm}>
                <option value="5">5 sao - Rất hài lòng</option>
                <option value="4">4 sao - Hài lòng</option>
                <option value="3">3 sao - Bình thường</option>
                <option value="2">2 sao - Chưa hài lòng</option>
                <option value="1">1 sao - Không hài lòng</option>
              </select>
            </label>

            <label className="feedback-content-field">
              <span>Nội dung góp ý</span>
              <textarea
                name="content"
                rows="6"
                value={form.content}
                onChange={updateForm}
                placeholder="Nội dung tối thiểu 10 ký tự..."
              ></textarea>
            </label>

            {message && <p className={`feedback-submit-message ${messageType}`}>{message}</p>}

            <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Đang gửi..." : "Gửi góp ý"}</button>
          </form>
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

export default FeedbackPage;
