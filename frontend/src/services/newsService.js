const requestJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Không thể tải dữ liệu tin tức");
  }

  return data.data;
};

export const getNews = () => requestJson("/api/news");

export const getNewsDetail = (id) => requestJson(`/api/news/${id}`);
