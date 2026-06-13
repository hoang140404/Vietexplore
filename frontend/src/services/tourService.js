const buildQueryString = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, value);
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
};

const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể tải dữ liệu");
  }

  return data.data;
};

export const getTours = (filters) => requestJson(`/api/tours${buildQueryString(filters)}`);

export const getFeaturedTours = () => requestJson("/api/tours/featured");

export const getHotDealTours = () => requestJson("/api/tours/hot-deals");

export const getTourDetail = (id) => requestJson(`/api/tours/${id}`);
