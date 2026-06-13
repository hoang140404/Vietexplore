const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Khong the xu ly yeu cau admin");
  }

  return data.data;
};

export const getAdminDashboard = (token) =>
  requestJson("/api/admin/dashboard", {
    headers: authHeaders(token)
  });

export const getAdminFeedbacks = (token) =>
  requestJson("/api/admin/feedbacks", {
    headers: authHeaders(token)
  });

export const updateAdminFeedbackStatus = (token, id, status) =>
  requestJson(`/api/admin/feedbacks/${id}/status`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ status })
  });

export const getAdminUsers = (token) =>
  requestJson("/api/admin/users", {
    headers: authHeaders(token)
  });

export const resetAdminUserPassword = (token, id, password) =>
  requestJson(`/api/admin/users/${id}/password`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ password })
  });

export const deleteAdminUser = (token, id) =>
  requestJson(`/api/admin/users/${id}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });

export const getAdminOrders = (token) =>
  requestJson("/api/admin/orders", {
    headers: authHeaders(token)
  });

export const getAdminOrderById = (token, id) =>
  requestJson(`/api/admin/orders/${id}`, {
    headers: authHeaders(token)
  });

export const updateAdminOrderStatus = (token, id, status) =>
  requestJson(`/api/admin/orders/${id}/status`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ status })
  });

export const getAdminResource = (token, resource) =>
  requestJson(`/api/admin/${resource}`, {
    headers: authHeaders(token)
  });

export const createAdminResource = (token, resource, payload) =>
  requestJson(`/api/admin/${resource}`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });

export const updateAdminResource = (token, resource, id, payload) =>
  requestJson(`/api/admin/${resource}/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });

export const deleteAdminResource = (token, resource, id) =>
  requestJson(`/api/admin/${resource}/${id}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });

export const uploadAdminImage = async (token, type, file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`/api/admin/upload/${type}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  });
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Khong the upload anh");
  }

  return data.data;
};
