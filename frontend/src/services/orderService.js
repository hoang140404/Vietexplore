const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
});

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể xử lý đơn hàng");
  }

  return data.data;
};

export const createOrderFromCart = (token, orderInfo) =>
  requestJson("/api/orders", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(orderInfo)
  });

export const confirmBankTransferOrder = (token, orderId) =>
  requestJson(`/api/orders/${orderId}/confirm-transfer`, {
    method: "PUT",
    headers: authHeaders(token)
  });

export const getMyOrders = (token) =>
  requestJson("/api/orders/my-orders", {
    headers: authHeaders(token)
  });
