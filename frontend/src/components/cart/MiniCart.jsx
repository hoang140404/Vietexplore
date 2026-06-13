import { useEffect, useMemo, useState } from "react";
import { getCartItems } from "../../services/cartService.js";
import { getItemDisplayImage, getTourSlideImage } from "../../utils/tourImages.js";

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

function MiniCart({ isOpen, token, onClose, onRequestAuth, onCartPage, onCheckoutPage, refreshKey }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const latestItems = useMemo(() => items.slice(0, 3), [items]);
  const total = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0),
    [items]
  );

  useEffect(() => {
    const loadItems = async () => {
      if (!isOpen || !token) return;

      setIsLoading(true);
      setMessage("");

      try {
        const data = await getCartItems(token);
        setItems(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, [isOpen, token, refreshKey]);

  if (!isOpen) return null;

  return (
    <div className="mini-cart-overlay" onClick={onClose}>
      <aside className="mini-cart-panel" role="dialog" aria-modal="true" aria-labelledby="mini-cart-title" onClick={(event) => event.stopPropagation()}>
        <header className="mini-cart-header">
          <div>
            <span>VietExplore</span>
            <h2 id="mini-cart-title">Giỏ hàng</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng giỏ hàng">×</button>
        </header>

        {!token ? (
          <div className="mini-cart-empty">
            <p>Bạn cần đăng nhập để xem giỏ hàng.</p>
            <button type="button" onClick={() => onRequestAuth?.("login")}>Đăng nhập</button>
          </div>
        ) : (
          <>
            {isLoading && <p className="mini-cart-message">Đang tải giỏ hàng...</p>}
            {message && <p className="mini-cart-message error">{message}</p>}

            {!isLoading && items.length === 0 && !message && (
              <div className="mini-cart-empty">
                <p>Giỏ hàng của bạn đang trống.</p>
                <button type="button" onClick={onCartPage}>Xem giỏ hàng</button>
              </div>
            )}

            {items.length > 0 && (
              <>
                <div className="mini-cart-list">
                  {latestItems.map((item) => (
                    <article className="mini-cart-item" key={item.id}>
                      <img
                        src={getItemDisplayImage(item)}
                        alt={item.title}
                        onError={(event) => { event.currentTarget.src = getTourSlideImage(1); }}
                      />
                      <div>
                        <h3>{item.title}</h3>
                        <span>x{item.quantity}</span>
                        <strong>{formatCurrency(Number(item.price || 0) * Number(item.quantity || 0))}</strong>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="mini-cart-total">
                  <span>Tổng tiền</span>
                  <strong>{formatCurrency(total)}</strong>
                </div>

                <div className="mini-cart-actions">
                  <button type="button" className="secondary-action" onClick={onCartPage}>Xem giỏ hàng</button>
                  <button type="button" className="primary-action" onClick={onCheckoutPage}>Thanh toán</button>
                </div>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}

export default MiniCart;
