import { useEffect, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import TourExplorer from "../components/tours/TourExplorer.jsx";
import { getCartItems } from "../services/cartService.js";

const menuItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

function TourPage({ user, token, onLogout, onRequestAuth, onAccount, onBackHome, onHotelPage, onVehiclePage, onShopPage, onNewsPage, onFeedbackPage, onCartPage, onCartChanged, initialView, initialFilters }) {
  const [cartRefreshKey, setCartRefreshKey] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [tourIntent, setTourIntent] = useState({
    view: initialView,
    filters: initialFilters
  });

  useEffect(() => {
    const loadCartCount = async () => {
      if (!token) {
        setCartCount(0);
        return;
      }

      try {
        const items = await getCartItems(token);
        const totalQuantity = Array.isArray(items)
          ? items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
          : 0;
        setCartCount(totalQuantity);
      } catch {
        setCartCount(0);
      }
    };

    loadCartCount();
  }, [token, cartRefreshKey]);

  const refreshCart = () => {
    setCartRefreshKey((current) => current + 1);
    onCartChanged?.();
  };

  useEffect(() => {
    setTourIntent({
      view: initialView,
      filters: initialFilters
    });
  }, [initialView, initialFilters]);

  return (
    <main className="page-shell">
      <section className="site-frame">
        <header
          className="top-bar"
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.target.tagName !== "INPUT") return;

            const keyword = event.target.value?.trim();
            event.preventDefault();
            window.setTimeout(() => {
              setTourIntent({
                view: "all",
                filters: keyword ? { keyword } : {}
              });
            }, 500);
          }}
        >
          <div className="hotline">
            <span>Hotline:</span>
            <strong>(+84)3328623316</strong>
            <span className="chevron">⌄</span>
          </div>

          <label className="search-box" aria-label="Tìm kiếm điểm đến">
            <span className="search-icon">⌕</span>
            <input placeholder="Bạn muốn đi du lịch ở đâu?" />
          </label>

          <div className="quick-actions">
            <button type="button" onClick={onFeedbackPage}>▤ Phiếu góp ý</button>
            <AccountButton user={user} onAccount={onAccount} onLogout={onLogout} onRequestAuth={onRequestAuth} />
            <button type="button" className="cart" aria-label="Giỏ hàng" onClick={onCartPage}>
              🛒
              {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
            </button>
          </div>
        </header>

        <nav className="nav-bar" aria-label="Điều hướng tour">
          <button type="button" className="logo account-logo-button" onClick={onBackHome} aria-label="VietExplore">
            <img className="logo-mark" src={cloverLogo} alt="" aria-hidden="true" />
            <span>
              <strong>VietExplore</strong>
              <small>Travel website</small>
            </span>
          </button>

          <div className="nav-links">
            {menuItems.map((item) => (
              <a
                href="#"
                key={item}
                className={item === "Tour" ? "active" : ""}
                onClick={(event) => {
                  event.preventDefault();

                  if (item === "Khách sạn") {
                    onHotelPage?.();
                    return;
                  }

                  if (item === "Thuê xe") {
                    onVehiclePage?.();
                    return;
                  }

                  if (item === "Shop du lịch") {
                    onShopPage?.();
                    return;
                  }

                  if (item === "Tin & sự kiện") {
                    onNewsPage?.();
                    return;
                  }

                  if (item !== "Tour") {
                    onBackHome?.();
                  }
                }}
              >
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

        <div className="account-breadcrumb">Trang Chủ &gt; Tour du lịch</div>

        <TourExplorer
          user={user}
          token={token}
          onRequestAuth={onRequestAuth}
          onCartChanged={refreshCart}
          initialView={tourIntent.view}
          initialFilters={tourIntent.filters}
        />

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

export default TourPage;
