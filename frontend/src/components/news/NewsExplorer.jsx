import { useEffect, useMemo, useState } from "react";
import { getNews } from "../../services/newsService.js";

const initialFilters = {
  keyword: "",
  category: ""
};

const newsImageSources = [
  "/images/news/1.png",
  "/images/news/2.png",
  "/images/news/3.png",
  "/images/news/4.png"
];

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getNewsImage = (article, index = 0) => {
  const storedImage = article?.image || article?.imageUrl;
  if (typeof storedImage === "string" && storedImage.trim()) {
    return storedImage.trim();
  }

  const numericId = Number(article?.id);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % newsImageSources.length
    : index % newsImageSources.length;

  return newsImageSources[imageIndex];
};

const formatDate = (value) => {
  if (!value) return "Đang cập nhật";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Đang cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).format(date);
};

const filterNews = (articles, filters) => {
  const keyword = normalizeText(filters.keyword);

  return articles.filter((article) => {
    const keywordMatched =
      !keyword ||
      normalizeText(`${article.title} ${article.summary} ${article.content}`).includes(keyword);
    const categoryMatched = !filters.category || article.category === filters.category;

    return keywordMatched && categoryMatched;
  });
};

function NewsExplorer({ initialFilters: requestedFilters, onOpenArticle }) {
  const [filters, setFilters] = useState({ ...initialFilters, ...(requestedFilters || {}) });
  const [articles, setArticles] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadNews = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const data = await getNews();
        setArticles(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadNews();
  }, []);

  const categories = useMemo(() => {
    const categorySet = new Set(articles.map((article) => article.category).filter(Boolean));
    return Array.from(categorySet);
  }, [articles]);

  const visibleArticles = useMemo(() => filterNews(articles, filters), [articles, filters]);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  return (
    <section className="tour-explorer news-explorer" aria-labelledby="news-explorer-title">
      <div className="section-heading tour-explorer-heading">
        <h2 id="news-explorer-title">Tin & Sự kiện</h2>
        <span>Cập nhật kinh nghiệm, xu hướng và thông tin du lịch mới</span>
      </div>

      <form className="tour-filter-panel news-filter-panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          <span>Tìm kiếm bài viết</span>
          <input name="keyword" value={filters.keyword} onChange={updateFilter} placeholder="Visa, Đà Lạt, du lịch xanh..." />
        </label>

        <label>
          <span>Danh mục</span>
          <select name="category" value={filters.category} onChange={updateFilter}>
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option value={category} key={category}>{category}</option>
            ))}
          </select>
        </label>

        <button type="button" onClick={resetFilters}>Xóa lọc</button>
      </form>

      {message && <p className="tour-message error">{message}</p>}
      {isLoading && <p className="tour-message">Đang tải bài viết...</p>}

      {!isLoading && (
        <div className="news-layout">
          <div className="news-list">
            {visibleArticles.map((article, index) => {
              const articleImage = getNewsImage(article, index);

              return (
                <article className="news-card" key={article.id}>
                  <img src={articleImage} alt={article.title} onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }} />
                  <div className="news-card-content">
                    <div className="news-meta">
                      <span>{article.category || "Tin du lịch"}</span>
                      <small>{formatDate(article.created_at)}</small>
                    </div>
                    <h3>{article.title}</h3>
                    <p>{article.summary || article.content}</p>
                    <button type="button" onClick={() => onOpenArticle?.(article.id)}>
                      Xem chi tiết
                    </button>
                  </div>
                </article>
              );
            })}

            {visibleArticles.length === 0 && <p className="tour-empty">Không tìm thấy bài viết phù hợp.</p>}
          </div>

          <aside className="news-side-panel">
            <h3>Danh mục</h3>
            <button type="button" className={!filters.category ? "active" : ""} onClick={() => setFilters((current) => ({ ...current, category: "" }))}>
              Tất cả
            </button>
            {categories.map((category) => (
              <button
                type="button"
                className={filters.category === category ? "active" : ""}
                onClick={() => setFilters((current) => ({ ...current, category }))}
                key={category}
              >
                {category}
              </button>
            ))}
          </aside>
        </div>
      )}
    </section>
  );
}

export default NewsExplorer;
