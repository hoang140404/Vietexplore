import { useEffect, useState } from "react";
import cloverLogo from "../../assets/clover-logo.svg";
import { loginUser, registerUser, saveAuthSession } from "../../services/authService.js";
import LoginForm from "./LoginForm.jsx";
import RegisterForm from "./RegisterForm.jsx";

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  password: ""
};

function AuthPage({ initialMode = "login", onAuthenticated, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [isLoading, setIsLoading] = useState(false);

  const isRegister = mode === "register";

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setMessage("");
    setMessageType("error");
    setIsLoading(true);

    try {
      if (isRegister) {
        await registerUser({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password
        });

        setMode("login");
        setForm((current) => ({
          ...initialForm,
          email: current.email.trim()
        }));
        setMessageType("success");
        setMessage("Đăng ký thành công. Vui lòng đăng nhập.");
        return;
      }

      const session = await loginUser({
        email: form.email.trim(),
        password: form.password
      });

      saveAuthSession(session);
      onAuthenticated(session);
    } catch (error) {
      setMessageType("error");
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ. Vui lòng thử lại." : error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setMode((current) => (current === "login" ? "register" : "login"));
    setMessage("");
    setMessageType("error");
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        {onBack && (
          <button type="button" className="auth-back-button" onClick={onBack}>
            Quay lại trang chủ
          </button>
        )}

        <a href="#" className="auth-logo" aria-label="VietExplore">
          <img src={cloverLogo} alt="" aria-hidden="true" />
          <span>
            <strong>VietExplore</strong>
            <small>Travel website</small>
          </span>
        </a>

        {isRegister ? (
          <RegisterForm
            form={form}
            message={message}
            messageType={messageType}
            isLoading={isLoading}
            onChange={updateForm}
            onSubmit={submitAuth}
            onSwitchMode={switchMode}
          />
        ) : (
          <LoginForm
            form={form}
            message={message}
            messageType={messageType}
            isLoading={isLoading}
            onChange={updateForm}
            onSubmit={submitAuth}
            onSwitchMode={switchMode}
          />
        )}
      </section>
    </main>
  );
}

export default AuthPage;
