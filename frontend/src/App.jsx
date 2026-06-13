import { useEffect, useRef, useState } from "react";
import AuthPage from "./components/auth/AuthPage.jsx";
import MiniCart from "./components/cart/MiniCart.jsx";
import ChatWidget from "./components/chat/ChatWidget.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage.jsx";
import FeedbackPage from "./pages/FeedbackPage.jsx";
import HotelPage from "./pages/HotelPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import NewsPage from "./pages/NewsPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import TourPage from "./pages/TourPage.jsx";
import VehiclePage from "./pages/VehiclePage.jsx";
import { clearAuthSession, getAuthSession, getUserProfile, saveAuthSession } from "./services/authService.js";
import { getCartItems } from "./services/cartService.js";

const getPageFromPath = () => {
  if (window.location.pathname === "/cart") return "cart";
  if (window.location.pathname === "/checkout") return "checkout";
  return "home";
};

const TRANSITION_DELAY = 500;
const initialAuthSession = getAuthSession();

function App() {
  const [auth, setAuth] = useState(initialAuthSession);
  const [isAuthChecking, setIsAuthChecking] = useState(Boolean(initialAuthSession.token));
  const [authMode, setAuthMode] = useState(null);
  const [page, setPage] = useState(getPageFromPath);
  const [afterAuthPage, setAfterAuthPage] = useState(null);
  const [cartRefreshKey, setCartRefreshKey] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [pageIntent, setPageIntent] = useState(null);
  const transitionTimerRef = useRef(null);

  const navigateTo = (nextPage, intent = null) => {
    window.clearTimeout(transitionTimerRef.current);

    transitionTimerRef.current = window.setTimeout(() => {
      setPage(nextPage);
      setPageIntent(intent);

      const nextPath = nextPage === "cart" ? "/cart" : nextPage === "checkout" ? "/checkout" : "/";
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, "", nextPath);
      }
    }, TRANSITION_DELAY);
  };

  const refreshCart = () => {
    setCartRefreshKey((current) => current + 1);
  };

  const openMiniCart = () => {
    setIsMiniCartOpen(true);
  };

  const goToCart = () => {
    setIsMiniCartOpen(false);
    navigateTo("cart");
  };

  const goToCheckout = () => {
    setIsMiniCartOpen(false);
    navigateTo("checkout");
  };

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromPath());
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => () => {
    window.clearTimeout(transitionTimerRef.current);
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const verifySession = async () => {
      if (!auth.token) {
        setIsAuthChecking(false);
        return;
      }

      setIsAuthChecking(true);

      try {
        const user = await getUserProfile(auth.token);
        if (isCancelled) return;

        const nextAuth = {
          token: auth.token,
          user
        };

        setAuth(nextAuth);
        saveAuthSession(nextAuth);
      } catch {
        if (isCancelled) return;

        clearAuthSession();
        setAuth({ token: null, user: null });
        setPage("home");
      } finally {
        if (!isCancelled) {
          setIsAuthChecking(false);
        }
      }
    };

    verifySession();

    return () => {
      isCancelled = true;
    };
  }, [auth.token]);

  useEffect(() => {
    const loadCartCount = async () => {
      if (!auth.token) {
        setCartCount(0);
        return;
      }

      try {
        const items = await getCartItems(auth.token);
        const totalQuantity = Array.isArray(items)
          ? items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
          : 0;
        setCartCount(totalQuantity);
      } catch {
        setCartCount(0);
      }
    };

    loadCartCount();
  }, [auth.token, cartRefreshKey]);

  const renderWithMiniCart = (content) => (
    <>
      {content}
      <MiniCart
        isOpen={isMiniCartOpen}
        token={auth.token}
        refreshKey={cartRefreshKey}
        onClose={() => setIsMiniCartOpen(false)}
        onRequestAuth={(mode) => requestAuth(mode)}
        onCartPage={goToCart}
        onCheckoutPage={goToCheckout}
      />
      <ChatWidget
        user={auth.user}
        token={auth.token}
        onRequestAuth={(mode) => requestAuth(mode)}
      />
    </>
  );

  const handleAuthenticated = ({ token, user }) => {
    setAuth({ token, user });
    setAuthMode(null);
    navigateTo(user?.role === "admin" ? "admin" : afterAuthPage || "account");
    setAfterAuthPage(null);
    refreshCart();
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuth({ token: null, user: null });
    setIsMiniCartOpen(false);
    navigateTo("home");
  };

  const handleUserUpdate = (user) => {
    setAuth((current) => ({
      ...current,
      user
    }));
  };

  const requestAuth = (mode, nextPage = null) => {
    setAfterAuthPage(nextPage);
    setAuthMode(mode);
  };

  if (isAuthChecking) {
    return null;
  }

  if (authMode) {
    return (
      <>
        <AuthPage
          initialMode={authMode}
          onAuthenticated={handleAuthenticated}
          onBack={() => setAuthMode(null)}
        />
      </>
    );
  }

  if (auth.token && auth.user?.role === "admin") {
    return (
      <>
        <AdminPage
          user={auth.user}
          token={auth.token}
          onLogout={handleLogout}
        />
      </>
    );
  }

  if (auth.token && page === "account") {
    return renderWithMiniCart(
      <AccountPage
        user={auth.user}
        token={auth.token}
        onBackHome={() => navigateTo("home")}
        onLogout={handleLogout}
        onUserUpdate={handleUserUpdate}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        cartCount={cartCount}
      />
    );
  }

  if (page === "cart") {
    return renderWithMiniCart(
      <CartPage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "cart")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCheckoutPage={goToCheckout}
        onCartOpen={openMiniCart}
      />
    );
  }

  if (page === "checkout") {
    return renderWithMiniCart(
      <CheckoutPage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "checkout")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onCartPage={goToCart}
        onCartOpen={openMiniCart}
        cartCount={cartCount}
        onOrderSuccess={refreshCart}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
      />
    );
  }

  if (page === "tour") {
    return renderWithMiniCart(
      <TourPage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "tour")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        onCartChanged={refreshCart}
        initialView={pageIntent?.view}
        initialFilters={pageIntent?.filters}
      />
    );
  }

  if (page === "hotel") {
    return renderWithMiniCart(
      <HotelPage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "hotel")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        onCartChanged={refreshCart}
        initialFilters={pageIntent?.filters}
      />
    );
  }

  if (page === "vehicle") {
    return renderWithMiniCart(
      <VehiclePage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "vehicle")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        onCartChanged={refreshCart}
        initialFilters={pageIntent?.filters}
      />
    );
  }

  if (page === "shop") {
    return renderWithMiniCart(
      <ShopPage
        user={auth.user}
        token={auth.token}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "shop")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onNewsPage={() => navigateTo("news")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        onCartChanged={refreshCart}
        initialFilters={pageIntent?.filters}
      />
    );
  }

  if (page === "news") {
    return renderWithMiniCart(
      <NewsPage
        user={auth.user}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "news")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onFeedbackPage={() => navigateTo("feedback")}
        onCartPage={openMiniCart}
        cartCount={cartCount}
        initialFilters={pageIntent?.filters}
      />
    );
  }

  if (page === "feedback") {
    return renderWithMiniCart(
      <FeedbackPage
        user={auth.user}
        onLogout={handleLogout}
        onRequestAuth={(mode) => requestAuth(mode, "feedback")}
        onAccount={() => navigateTo("account")}
        onBackHome={() => navigateTo("home")}
        onTourPage={() => navigateTo("tour")}
        onHotelPage={() => navigateTo("hotel")}
        onVehiclePage={() => navigateTo("vehicle")}
        onShopPage={() => navigateTo("shop")}
        onNewsPage={() => navigateTo("news")}
        onCartPage={openMiniCart}
        cartCount={cartCount}
      />
    );
  }

  return renderWithMiniCart(
    <HomePage
      user={auth.user}
      token={auth.token}
      onLogout={handleLogout}
      onRequestAuth={(mode) => requestAuth(mode)}
      onAccount={() => navigateTo("account")}
      onTourPage={(intent) => navigateTo("tour", intent)}
      onHotelPage={(intent) => navigateTo("hotel", intent)}
      onVehiclePage={(intent) => navigateTo("vehicle", intent)}
      onShopPage={(intent) => navigateTo("shop", intent)}
      onNewsPage={(intent) => navigateTo("news", intent)}
      onFeedbackPage={() => navigateTo("feedback")}
      onCartPage={openMiniCart}
    />
  );
}

export default App;
