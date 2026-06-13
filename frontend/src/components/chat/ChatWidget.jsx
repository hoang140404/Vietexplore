import { useEffect, useRef, useState } from "react";
import { getMyChat, sendMyChatMessage } from "../../services/chatService.js";
import { renderLinkedText } from "../../utils/linkifyText.jsx";

function ChatWidget({ user, token, onRequestAuth }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const loadChat = async ({ silent = false } = {}) => {
    if (!token || !isOpen) return;

    if (!silent) setIsLoading(true);
    setMessage("");

    try {
      const data = await getMyChat(token);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (error) {
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  useEffect(() => {
    loadChat();
  }, [isOpen, token]);

  useEffect(() => {
    if (!isOpen || !token) return undefined;

    const interval = window.setInterval(() => {
      loadChat({ silent: true });
    }, 4000);

    return () => window.clearInterval(interval);
  }, [isOpen, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleOpen = () => {
    if (!token) {
      onRequestAuth?.("login");
      return;
    }

    setIsOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const content = draft.trim();
    if (!content || !token) return;

    setIsSending(true);
    setMessage("");

    try {
      await sendMyChatMessage(token, content);
      setDraft("");
      await loadChat({ silent: true });
    } catch (error) {
      setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="chat-widget">
      {isOpen && token && (
        <section className="chat-box" aria-label="Chat với VietExplore">
          <header className="chat-box-header">
            <div>
              <strong>VietExplore hỗ trợ</strong>
              <span>{user?.full_name || user?.email || "Khách hàng"}</span>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} aria-label="Đóng chat">×</button>
          </header>

          <div className="chat-box-body">
            {isLoading ? (
              <p className="chat-empty">Đang tải tin nhắn...</p>
            ) : messages.length === 0 ? (
              <p className="chat-empty">Bạn cần tư vấn tour, khách sạn hay đơn hàng? Gửi tin nhắn cho admin tại đây.</p>
            ) : (
              messages.map((item) => (
                <article
                  className={item.sender_role === "user" ? "chat-message me" : "chat-message admin"}
                  key={item.id}
                >
                  <p>{renderLinkedText(item.message)}</p>
                  <small>{item.sender_role === "user" ? "Bạn" : "Admin"}</small>
                </article>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {message && <p className="chat-status">{message}</p>}

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Nhập tin nhắn..."
            />
            <button type="submit" disabled={isSending || !draft.trim()}>
              {isSending ? "..." : "Gửi"}
            </button>
          </form>
        </section>
      )}

      <button type="button" className="chat-floating-button" onClick={handleOpen}>
        <img src="/slides/chatbox.jpg" alt="" aria-hidden="true" />
        <span className="chat-floating-label">Chat hỗ trợ</span>
      </button>
    </div>
  );
}

export default ChatWidget;
