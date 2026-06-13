function LoginForm({ form, message, messageType, isLoading, onChange, onSubmit, onSwitchMode }) {
  return (
    <>
      <div className="auth-heading">
        <h1 id="auth-title">Đăng nhập</h1>
        <p>Đăng nhập để vào giao diện chính.</p>
      </div>

      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          <span>Email</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={onChange}
            placeholder="user@gmail.com"
            required
          />
        </label>

        <label>
          <span>Mật khẩu</span>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            placeholder="123456"
            required
            minLength="6"
          />
        </label>

        {message && <p className={`auth-message ${messageType}`}>{message}</p>}

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Đang xử lý..." : "Đăng nhập"}
        </button>
      </form>

      <div className="auth-switch">
        <span>Chưa có tài khoản?</span>
        <button type="button" onClick={onSwitchMode}>
          Đăng ký
        </button>
      </div>
    </>
  );
}

export default LoginForm;
