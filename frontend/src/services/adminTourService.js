const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể xử lý tour");
  }

  return data.data;
};

export const getAdminTours = (token) =>
  requestJson("/api/admin/tours", {
    headers: authHeaders(token)
  });

export const createAdminTour = (token, tour) =>
  requestJson("/api/admin/tours", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(tour)
  });

export const updateAdminTour = (token, id, tour) =>
  requestJson(`/api/admin/tours/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(tour)
  });

export const deleteAdminTour = (token, id) =>
  requestJson(`/api/admin/tours/${id}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });
