import { useState } from "react";

function AccountButton({ user, onAccount, onLogout, onRequestAuth }) {
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => {
    setIsOpen(false);
  };

  const openAuth = (mode) => {
    closeMenu();
    onRequestAuth(mode);
  };

  const openAccount = () => {
    closeMenu();
    onAccount?.();
  };

  const logout = () => {
    closeMenu();
    onLogout?.();
  };

  return (
    <div className="account-menu">
      <button
        type="button"
        className="account-button"
        aria-label="Tài khoản"
        aria-expanded={isOpen}
        title={user?.full_name || "Tài khoản"}
        onClick={() => setIsOpen((current) => !current)}
      >
        <img className="account-icon" src="/slides/h4.png" alt="" aria-hidden="true" />
      </button>

      {isOpen && user && (
        <div className="account-popover signed-in" role="dialog" aria-label="Tài khoản">
          <div className="account-popover-user">
            <strong>{user.full_name || "Tài khoản"}</strong>
            <span>{user.email}</span>
          </div>
          <button type="button" className="account-menu-action" onClick={openAccount}>
            Thông tin tài khoản
          </button>
          <button type="button" className="account-menu-action logout" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      )}

      {isOpen && !user && (
        <div className="account-popover" role="dialog" aria-label="Tài khoản">
          <button type="button" className="account-login-action" onClick={() => openAuth("login")}>
            Đăng nhập
          </button>
          <p>
            Bạn chưa có tài khoản?{" "}
            <button type="button" onClick={() => openAuth("register")}>
              Đăng ký
            </button>{" "}
            ngay
          </p>
        </div>
      )}
    </div>
  );
}

export default AccountButton;
