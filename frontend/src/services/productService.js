const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể tải dữ liệu sản phẩm");
  }

  return data.data;
};

export const getProducts = () => requestJson("/api/products");

export const getProductDetail = (id) => requestJson(`/api/products/${id}`);
