import { useEffect, useMemo, useState } from "react";
import { clearCartItems, getCartItems, removeCartItem, updateCartItemQuantity } from "../../services/cartService.js";
import { createOrderFromCart, getMyOrders } from "../../services/orderService.js";

const itemTypeLabels = {
  tour: "Tour",
  hotel: "Khách sạn",
  vehicle: "Thuê xe",
  product: "Sản phẩm",
  flight: "Vé máy bay",
  visa: "Visa"
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

function CartDrawer({ isOpen, user, token, refreshKey, onClose, onRequestAuth, onCartChanged }) {
  const [activeTab, setActiveTab] = useState("cart");
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isLoading, setIsLoading] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0),
    [cartItems]
  );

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
    if (isOpen && token) {
      loadCartAndOrders();
    }
  }, [isOpen, token, refreshKey]);

  const updateQuantity = async (item, quantity) => {
    try {
      await updateCartItemQuantity(token, item.id, quantity);
      await loadCartAndOrders();
      onCartChanged?.();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    }
  };

  const removeItem = async (item) => {
    try {
      await removeCartItem(token, item.id);
      await loadCartAndOrders();
      onCartChanged?.();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    }
  };

  const clearAllItems = async () => {
    if (cartItems.length === 0) return;

    const confirmed = window.confirm("Bạn có chắc muốn xóa toàn bộ giỏ hàng không?");
    if (!confirmed) return;

    try {
      await clearCartItems(token);
      setMessageType("success");
      setMessage("Đã xóa toàn bộ giỏ hàng.");
      await loadCartAndOrders();
      onCartChanged?.();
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
      setMessage("Đặt dịch vụ thành công. Bạn có thể xem trong mục Đơn đã đặt.");
      setActiveTab("orders");
      await loadCartAndOrders();
      onCartChanged?.();
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsOrdering(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cart-drawer-overlay" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <aside className="cart-drawer">
        <header className="cart-drawer-header">
          <div>
            <span>VietExplore</span>
            <h2 id="cart-drawer-title">Giỏ hàng</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng giỏ hàng">×</button>
        </header>

        {!token ? (
          <div className="cart-login-box">
            <p>Bạn cần đăng nhập để xem giỏ hàng và đặt tour.</p>
            <button type="button" onClick={() => onRequestAuth?.("login")}>Đăng nhập</button>
          </div>
        ) : (
          <>
            <div className="cart-tabs">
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
              <section className="cart-items">
                {cartItems.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <img src={item.image || "/slides/h3.png"} alt={item.title} />
                    <div>
                      <span className="cart-item-type">{itemTypeLabels[item.item_type] || item.item_type}</span>
                      <h3>{item.title}</h3>
                      <strong>{formatCurrency(item.price)}</strong>
                      <div className="cart-quantity">
                        <button type="button" onClick={() => updateQuantity(item, Math.max(1, item.quantity - 1))}>-</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item, item.quantity + 1)}>+</button>
                        <button type="button" className="cart-remove" onClick={() => removeItem(item)}>Xóa</button>
                      </div>
                    </div>
                  </article>
                ))}

                {cartItems.length === 0 && <p className="cart-empty">Chưa có dịch vụ nào trong giỏ hàng.</p>}

                <div className="cart-summary">
                  <span>Tổng tiền</span>
                  <strong>{formatCurrency(cartTotal)}</strong>
                  <button type="button" className="cart-clear-button" onClick={clearAllItems} disabled={cartItems.length === 0}>
                    Xóa toàn bộ giỏ
                  </button>
                  <button type="button" onClick={checkout} disabled={isOrdering || cartItems.length === 0}>
                    {isOrdering ? "Đang đặt..." : "Đặt dịch vụ"}
                  </button>
                </div>
              </section>
            )}

            {activeTab === "orders" && (
              <section className="cart-orders">
                {orders.map((order) => (
                  <article className="cart-order-card" key={order.id}>
                    <div className="cart-order-heading">
                      <strong>Đơn #{order.id}</strong>
                      <span>{order.status}</span>
                    </div>
                    <p>Tổng tiền: {formatCurrency(order.total_amount)}</p>
                    {(order.items || []).map((item) => (
                      <div className="cart-order-item" key={item.id}>
                        <span>{item.title}</span>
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
      </aside>
    </div>
  );
}

export default CartDrawer;
