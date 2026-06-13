import { useEffect, useMemo, useState } from "react";
import { getNews, getNewsDetail } from "../../services/newsService.js";

const newsImageSources = [
  "/images/news/1.png",
  "/images/news/2.png",
  "/images/news/3.png",
  "/images/news/4.png"
];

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

const getArticleExcerpt = (item) => {
  const text = item?.summary || item?.content || "Bài viết cung cấp thêm góc nhìn, kinh nghiệm và lưu ý hữu ích cho hành trình du lịch của bạn.";
  const normalizedText = text.replace(/\s+/g, " ").trim();

  if (normalizedText.length <= 180) return normalizedText;
  return `${normalizedText.slice(0, 180).trim()}...`;
};

const getRelatedIntro = (item) =>
  `Gợi ý đọc tiếp: ${getArticleExcerpt(item)} Nội dung này giúp bạn chuẩn bị lịch trình kỹ hơn, so sánh lựa chọn phù hợp và tránh các lỗi thường gặp trước chuyến đi.`;

function NewsDetailView({ articleId, onBack, onOpenArticle }) {
  const [article, setArticle] = useState(null);
  const [articles, setArticles] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    const loadArticle = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const [detail, list] = await Promise.all([
          getNewsDetail(articleId),
          getNews()
        ]);

        if (isCancelled) return;
        setArticle(detail);
        setArticles(Array.isArray(list) ? list : []);
      } catch (error) {
        if (!isCancelled) {
          setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadArticle();

    return () => {
      isCancelled = true;
    };
  }, [articleId]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];

    const sameCategoryArticles = articles.filter((item) => item.id !== article.id && item.category === article.category);
    const otherArticles = articles.filter((item) => item.id !== article.id && item.category !== article.category);

    return [...sameCategoryArticles, ...otherArticles].slice(0, 4);
  }, [article, articles]);

  const openRelatedArticle = (id) => {
    onOpenArticle?.(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="tour-explorer news-detail-page" aria-labelledby="news-detail-page-title">
      <button type="button" className="news-detail-back" onClick={onBack}>
        Quay lại danh sách tin
      </button>

      {message && <p className="tour-message error">{message}</p>}
      {isLoading && <p className="tour-message">Đang tải bài viết...</p>}

      {!isLoading && article && (
        <article className="news-detail-page-article">
          <img
            className="news-detail-page-image"
            src={getNewsImage(article)}
            alt={article.title}
            onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
          />

          <div className="news-detail-content">
            <div className="news-meta">
              <span>{article.category || "Tin du lịch"}</span>
              <small>{formatDate(article.created_at)}</small>
            </div>

            <h1 id="news-detail-page-title">{article.title}</h1>
            {article.summary && <p className="news-summary">{article.summary}</p>}
            <div className="news-body">{article.content || article.summary}</div>

            <section className="related-news" aria-labelledby="related-news-title">
              <div className="related-news-heading">
                <h4 id="related-news-title">Bài viết liên quan</h4>
                <p>
                  Nếu bạn đang lên kế hoạch cho chuyến đi, những bài viết dưới đây sẽ giúp bạn tham khảo thêm điểm đến,
                  chi phí, giấy tờ cần chuẩn bị và các mẹo đặt dịch vụ thông minh hơn.
                </p>
              </div>
              <div className="related-news-list">
                {relatedArticles.map((item, index) => (
                  <button type="button" onClick={() => openRelatedArticle(item.id)} key={item.id}>
                    <img
                      src={getNewsImage(item, index)}
                      alt=""
                      aria-hidden="true"
                      onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
                    />
                    <small>{item.category || "Tin du lịch"} - {formatDate(item.created_at)}</small>
                    <span>{item.title}</span>
                    <p>{getRelatedIntro(item)}</p>
                    <strong>Đọc tiếp bài viết</strong>
                  </button>
                ))}

                {relatedArticles.length === 0 && <p>Chưa có bài viết liên quan.</p>}
              </div>
            </section>
          </div>
        </article>
      )}
    </section>
  );
}

export default NewsDetailView;
