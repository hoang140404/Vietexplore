const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể gửi yêu cầu");
  }

  return data.data;
};

export const getFeedbacks = () => requestJson("/api/feedbacks");

export const sendFeedback = (payload) =>
  requestJson("/api/feedbacks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
