const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể xử lý giỏ hàng");
  }

  return data.data;
};

export const getCartItems = (token) =>
  requestJson("/api/cart", {
    headers: authHeaders(token)
  });

export const addCartItem = (token, item) =>
  requestJson("/api/cart", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(item)
  });

export const updateCartItemQuantity = (token, id, quantity) =>
  requestJson(`/api/cart/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify({ quantity })
  });

export const removeCartItem = (token, id) =>
  requestJson(`/api/cart/${id}`, {
    method: "DELETE",
    headers: authHeaders(token)
  });

export const clearCartItems = (token) =>
  requestJson("/api/cart", {
    method: "DELETE",
    headers: authHeaders(token)
  });
