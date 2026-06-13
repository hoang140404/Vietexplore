const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể xử lý yêu cầu chat");
  }

  return data.data;
};

export const getMyChat = (token) =>
  requestJson("/api/chat/me", {
    headers: authHeaders(token)
  });

export const sendMyChatMessage = (token, message) =>
  requestJson("/api/chat/messages", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ message })
  });

export const getAdminChatConversations = (token) =>
  requestJson("/api/admin/chat/conversations", {
    headers: authHeaders(token)
  });

export const getAdminChatMessages = (token, conversationId) =>
  requestJson(`/api/admin/chat/conversations/${conversationId}/messages`, {
    headers: authHeaders(token)
  });

export const sendAdminChatMessage = (token, conversationId, message) =>
  requestJson(`/api/admin/chat/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ message })
  });
