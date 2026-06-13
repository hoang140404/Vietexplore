const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể tải danh sách góp ý");
  }

  return data.data;
};

export const getAdminFeedbacks = (token) =>
  requestJson("/api/admin/feedbacks", {
    headers: authHeaders(token)
  });
