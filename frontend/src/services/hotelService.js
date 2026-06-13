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
    throw new Error(data.message || "Không thể tải dữ liệu khách sạn");
  }

  return data.data;
};

export const getHotels = (filters) => requestJson(`/api/hotels${buildQueryString(filters)}`);

export const getHotelDetail = (id) => requestJson(`/api/hotels/${id}`);
