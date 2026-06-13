function RegisterForm({ form, message, messageType, isLoading, onChange, onSubmit, onSwitchMode }) {
  return (
    <>
      <div className="auth-heading">
        <h1 id="auth-title">Tạo tài khoản</h1>
        <p>Đăng ký tài khoản để đặt tour và quản lý giỏ hàng.</p>
      </div>

      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          <span>Họ tên</span>
          <input
            name="full_name"
            value={form.full_name}
            onChange={onChange}
            placeholder="Nguyễn Văn A"
            required
          />
        </label>

        <label>
          <span>Số điện thoại</span>
          <input name="phone" value={form.phone} onChange={onChange} placeholder="03328623316" />
        </label>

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
          {isLoading ? "Đang xử lý..." : "Đăng ký"}
        </button>
      </form>

      <div className="auth-switch">
        <span>Đã có tài khoản?</span>
        <button type="button" onClick={onSwitchMode}>
          Đăng nhập
        </button>
      </div>
    </>
  );
}

export default RegisterForm;
