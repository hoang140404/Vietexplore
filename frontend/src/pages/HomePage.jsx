import { useEffect, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import AccountButton from "../components/auth/AccountButton.jsx";
import { getCartItems } from "../services/cartService.js";
import { getFeedbacks, sendFeedback } from "../services/feedbackService.js";
import { getNews } from "../services/newsService.js";
import { getFeaturedTours, getHotDealTours } from "../services/tourService.js";
import { getTourSlideImage } from "../utils/tourImages.js";

const fallbackTours = [
  { title: "Xuôi địa miền Tây", price: "299.000đ", accent: "blue" },
  { title: "Tiếng gọi đại ngàn", price: "2 tr 599", accent: "orange" },
  { title: "Hành hương Cha Diệp", price: "790.000đ", accent: "pink" },
  { title: "Đất võ trời văn", price: "3 tr 499", accent: "orange" },
  { title: "Đà Lạt ngàn hoa", price: "1 tr 599", accent: "pink" },
  { title: "Hành trình di sản", price: "11 tr 999", accent: "orange" },
  { title: "Lục tỉnh miền Tây", price: "1 tr 999", accent: "orange" },
  { title: "Hành trình xuyên Việt", price: "17 tr 999", accent: "orange" }
];

const menuItems = ["Tour", "Khách sạn", "Thuê xe", "Shop du lịch", "Tin & sự kiện"];

const heroSlides = [
  { type: "main", label: "Việt Nam đa sắc" },
  { type: "image", label: "Vé rẻ mỗi ngày", src: "/slides/tour.png" },
  { type: "image", label: "Phú Quốc", src: "/slides/h.png" },
  { type: "image", label: "Đảo Bình Ba", src: "/slides/tour7.png" }
];

const featuredTours = [
  ["Đà Nẵng - Hội An 3N2Đ", "Từ 2.990.000đ", "★★★★★", "Khởi hành: 08/06/2026", "/slides/tour.png"],
  ["Phú Quốc thiên đường biển 4N3Đ", "Từ 4.590.000đ", "★★★★★", "Khởi hành: 12/06/2026", "/slides/tour1.png"],
  ["Đà Lạt ngàn hoa 3N3Đ", "Từ 2.390.000đ", "★★★★☆", "Khởi hành: 15/06/2026", "/slides/tour2.png"],
  ["Hà Nội - Hạ Long - Ninh Bình 4N3Đ", "Từ 5.290.000đ", "★★★★★", "Khởi hành: 18/06/2026", "/slides/tour3.png"],
  ["Sapa săn mây Fansipan 3N2Đ", "Từ 3.490.000đ", "★★★★★", "Khởi hành: 20/06/2026", "/slides/tour4.png"],
  ["Huế - Quảng Bình di sản 4N3Đ", "Từ 4.190.000đ", "★★★★☆", "Khởi hành: 22/06/2026", "/slides/tour5.png"],
  ["Nha Trang biển xanh 3N2Đ", "Từ 3.190.000đ", "★★★★★", "Khởi hành: 25/06/2026", "/slides/tour6.png"],
  ["Cần Thơ - Châu Đốc miền Tây 3N2Đ", "Từ 2.690.000đ", "★★★★☆", "Khởi hành: 28/06/2026", "/slides/tour.png"]
].map(([title, price, rating, nextDate, image]) => ({ title, price, rating, nextDate, image }));

const promotionTours = [
  {
    title: "Phú Quốc 3N2Đ - vé sát ngày",
    price: "3.290.000đ",
    oldPrice: "4.690.000đ",
    discount: "-30%",
    status: "Còn 6 chỗ",
    departure: "Khởi hành: 07/06/2026",
    image: "/slides/tour3.png"
  },
  {
    title: "Nha Trang - VinWonders 3N2Đ",
    price: "2.890.000đ",
    oldPrice: "3.990.000đ",
    discount: "-28%",
    status: "Còn 4 chỗ",
    departure: "Khởi hành: 09/06/2026",
    image: "/slides/tour4.png"
  },
  {
    title: "Đà Nẵng - Bà Nà - Hội An 3N2Đ",
    price: "2.690.000đ",
    oldPrice: "3.590.000đ",
    discount: "-25%",
    status: "Khởi hành gần",
    departure: "Khởi hành: 10/06/2026",
    image: "/slides/tour5.png"
  }
];

const destinationRegions = [
  ["Miền Bắc", [["Hà Nội", 10, "/slides/tour.png"], ["Hạ Long", 14, "/slides/tour1.png"], ["Sapa", 12, "/slides/tour2.png"], ["Ninh Bình", 8, "/slides/tour3.png"]]],
  ["Miền Trung", [["Đà Nẵng", 16, "/slides/tour4.png"], ["Hội An", 11, "/slides/tour5.png"], ["Huế", 9, "/slides/tour6.png"], ["Quy Nhơn", 7, "/slides/tour.png"]]],
  ["Miền Nam", [["Phú Quốc", 9, "/slides/tour1.png"], ["Đà Lạt", 13, "/slides/tour2.png"], ["Cần Thơ", 8, "/slides/tour3.png"], ["Côn Đảo", 6, "/slides/tour4.png"]]],
  ["Quốc tế", [["Thái Lan", 15, "/slides/tour5.png"], ["Hàn Quốc", 10, "/slides/tour6.png"], ["Nhật Bản", 12, "/slides/tour.png"], ["Singapore", 9, "/slides/tour1.png"]]]
].map(([name, places]) => ({
  name,
  places: places.map(([placeName, tours, image]) => ({ name: placeName, tours, image }))
}));

const comboPackages = [
  {
    title: "Combo vé máy bay + khách sạn",
    description: "Tối ưu chi phí cho lịch trình tự do, đã gồm vé khứ hồi và khách sạn trung tâm.",
    price: "Từ 3.490.000đ",
    tag: "Linh hoạt",
    image: "/slides/tour2.png"
  },
  {
    title: "Combo nghỉ dưỡng 3N2Đ",
    description: "Phù hợp kỳ nghỉ ngắn ngày với resort biển, buffet sáng và đưa đón sân bay.",
    price: "Từ 4.990.000đ",
    tag: "Bán chạy",
    image: "/slides/tour3.png"
  },
  {
    title: "Combo trăng mật",
    description: "Không gian riêng tư, phòng view đẹp, set dinner và trang trí kỷ niệm.",
    price: "Từ 6.790.000đ",
    tag: "Lãng mạn",
    image: "/slides/tour4.png"
  },
  {
    title: "Combo gia đình",
    description: "Lịch trình nhẹ, phòng gia đình, ưu đãi trẻ em và dịch vụ tiện cho cả nhà.",
    price: "Từ 5.590.000đ",
    tag: "Gia đình",
    image: "/slides/tour5.png"
  },
  {
    title: "Combo team building",
    description: "Gói nhóm công ty gồm lưu trú, ăn uống, sân chơi và MC theo yêu cầu.",
    price: "Từ 2.990.000đ/người",
    tag: "Theo nhóm",
    image: "/slides/tour6.png"
  }
];

const trustBenefits = [
  ["01", "Hỗ trợ 24/7", "Tư vấn nhanh qua hotline, Zalo, email."],
  ["02", "Giá tốt, minh bạch", "Không phát sinh chi phí ẩn."],
  ["03", "Lịch trình rõ ràng", "Chi tiết từng ngày, từng điểm đến."],
  ["04", "Thanh toán an toàn", "Hỗ trợ chuyển khoản, ví điện tử, đặt cọc."]
].map(([code, title, description]) => ({ code, title, description }));

const initialCustomerReviews = [
  {
    name: "Nguyễn Minh Anh",
    tour: "Đà Nẵng - Hội An 3N2Đ",
    rating: 5,
    content: "Tour Đà Nẵng rất vui, hướng dẫn viên nhiệt tình, khách sạn sạch đẹp.",
    avatar: "/slides/h4.png",
    photo: "/slides/tour.png"
  },
  {
    name: "Trần Quốc Huy",
    tour: "Phú Quốc thiên đường biển 4N3Đ",
    rating: 5,
    content: "Lịch trình vừa sức, biển đẹp, gia đình tôi rất hài lòng với cách hỗ trợ của VietExplore.",
    avatar: "/slides/h4.png",
    photo: "/slides/tour1.png"
  },
  {
    name: "Lê Bảo Trâm",
    tour: "Sapa săn mây Fansipan 3N2Đ",
    rating: 4,
    content: "Tư vấn nhanh, giá rõ ràng, điểm tham quan đúng như lịch trình đã gửi trước.",
    avatar: "/slides/h4.png",
    photo: "/slides/tour2.png"
  }
];

const travelGuides = [
  ["Kinh nghiệm du lịch Đà Lạt tự túc", "Cẩm nang Việt Nam", "Gợi ý lịch trình, điểm check-in, chi phí và những lưu ý để chuyến đi Đà Lạt nhẹ nhàng hơn.", "6 phút đọc", "/slides/camnang.jpg"],
  ["Nên đi Phú Quốc mùa nào?", "Du lịch biển đảo", "So sánh mùa khô, mùa mưa và thời điểm phù hợp để đặt tour nghỉ dưỡng, lặn biển, khám phá đảo.", "5 phút đọc", "/slides/camnang1.jpg"],
  ["Cần chuẩn bị gì khi đi tour nước ngoài?", "Du lịch quốc tế", "Checklist giấy tờ, hành lý, tiền tệ, bảo hiểm và các bước cần kiểm tra trước ngày khởi hành.", "7 phút đọc", "/slides/camnang2.jpg"],
  ["Thủ tục xin visa Hàn Quốc mới nhất", "Visa & hồ sơ", "Tổng hợp nhóm giấy tờ thường dùng, quy trình chuẩn bị hồ sơ và các lỗi hay gặp khi xin visa.", "8 phút đọc", "/slides/camnang3.jpg"]
].map(([title, category, excerpt, readTime, image]) => ({ title, category, excerpt, readTime, image }));

const flashSaleDeadline = Date.now() + (2 * 24 * 60 * 60 + 12 * 60 * 60 + 30 * 60) * 1000;

const getCountdownParts = () => {
  const remaining = Math.max(0, flashSaleDeadline - Date.now());
  const totalMinutes = Math.floor(remaining / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes };
};

const formatTimePart = (value) => String(value).padStart(2, "0");

const formatTourPrice = (price) => {
  const numericPrice = Number(price);
  return Number.isFinite(numericPrice) ? `Từ ${new Intl.NumberFormat("vi-VN").format(numericPrice)}đ` : price;
};

const formatHomeCurrency = (value) => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? `${new Intl.NumberFormat("vi-VN").format(numericValue)}đ` : value;
};

const normalizeSearchText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getStoredImage = (item) => {
  const image = item?.image || item?.imageUrl;
  return typeof image === "string" && image.trim() ? image.trim() : "";
};

const getTourHomeImage = (tour, index = 0) =>
  getStoredImage(tour) || getTourSlideImage(tour, index);

const getNewsHomeImage = (article, index = 0) =>
  getStoredImage(article) || ["/slides/camnang.jpg", "/slides/camnang1.jpg", "/slides/camnang2.jpg", "/slides/camnang3.jpg", "/slides/camnang4.jpg"][
    (Number(article?.id || index + 1) - 1) % 5
  ];

const mapTourToFeaturedCard = (tour, index = 0) => {
  const rating = Math.max(1, Math.min(5, Math.round(Number(tour.rating || 5))));

  return {
    id: tour.id,
    raw: tour,
    title: tour.title,
    price: `Từ ${formatHomeCurrency(tour.price)}`,
    rating: "★".repeat(rating) + "☆".repeat(5 - rating),
    nextDate: tour.departure ? `Khởi hành: ${tour.departure}` : tour.duration || "Lịch khởi hành linh hoạt",
    image: getTourHomeImage(tour, index)
  };
};

const mapTourToDealCard = (tour, index = 0) => {
  const price = Number(tour.price || 0);
  const oldPrice = Number(tour.old_price || 0);
  const discount = oldPrice > price && oldPrice > 0 ? `-${Math.round(((oldPrice - price) / oldPrice) * 100)}%` : "Hot";

  return {
    id: tour.id,
    raw: tour,
    title: tour.title,
    price: formatHomeCurrency(tour.price),
    oldPrice: oldPrice ? formatHomeCurrency(oldPrice) : "",
    discount,
    status: tour.available_slots ? `Còn ${tour.available_slots} chỗ` : "Ưu đãi hôm nay",
    departure: tour.departure ? `Khởi hành: ${tour.departure}` : tour.duration || "Lịch linh hoạt",
    image: getTourHomeImage(tour, index)
  };
};

const mapNewsToGuideCard = (article, index = 0) => ({
  id: article.id,
  raw: article,
  title: article.title,
  category: article.category || "Cẩm nang du lịch",
  excerpt: article.summary || article.content || "Bài viết cẩm nang từ VietExplore.",
  readTime: "5 phút đọc",
  image: getNewsHomeImage(article, index)
});

const mapFeedbackToReview = (feedback, index = 0) => ({
  name: feedback.full_name,
  tour: feedback.feedback_type || "Khách hàng VietExplore",
  rating: Math.max(1, Math.min(5, Number(feedback.rating || 5))),
  content: feedback.content,
  avatar: "/slides/h4.png",
  photo: getTourSlideImage(index + 1)
});

function HomePage({ user, token, onLogout, onRequestAuth, onAccount, onTourPage, onHotelPage, onVehiclePage, onShopPage, onNewsPage, onFeedbackPage, onCartPage }) {
  const [tours, setTours] = useState(fallbackTours);
  const [featuredTourList, setFeaturedTourList] = useState(featuredTours);
  const [promotionTourList, setPromotionTourList] = useState(promotionTours);
  const [guideList, setGuideList] = useState(travelGuides);
  const [activeSlide, setActiveSlide] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const [cartCount, setCartCount] = useState(0);
  const [homeSearch, setHomeSearch] = useState("");
  const [countdown, setCountdown] = useState(getCountdownParts);
  const [comboSearch, setComboSearch] = useState({
    travelDate: "",
    travelers: "2",
    roomType: "standard",
    departure: "TP. Hồ Chí Minh"
  });
  const [customerReviews, setCustomerReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    name: "",
    tour: "",
    rating: "5",
    content: "",
    photo: ""
  });
  const [reviewMessage, setReviewMessage] = useState("");
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);

  useEffect(() => {
    const loadTours = async () => {
      try {
        const response = await fetch("/api/tours");
        if (!response.ok) return;
        const data = await response.json();
        setTours(Array.isArray(data) ? data : data.data || fallbackTours);
      } catch {
        setTours(fallbackTours);
      }
    };

    loadTours();
  }, []);

  useEffect(() => {
    const loadHomepageSections = async () => {
      try {
        const data = await getFeaturedTours();
        if (Array.isArray(data) && data.length > 0) {
          setFeaturedTourList(data.slice(0, 8).map(mapTourToFeaturedCard));
        }
      } catch {
        setFeaturedTourList(featuredTours);
      }

      try {
        const data = await getHotDealTours();
        if (Array.isArray(data) && data.length > 0) {
          setPromotionTourList(data.slice(0, 3).map(mapTourToDealCard));
        }
      } catch {
        setPromotionTourList(promotionTours);
      }

      try {
        const data = await getNews();
        if (Array.isArray(data) && data.length > 0) {
          setGuideList(data.slice(0, 4).map(mapNewsToGuideCard));
        }
      } catch {
        setGuideList(travelGuides);
      }

      try {
        const data = await getFeedbacks();
        const highRatedFeedbacks = Array.isArray(data)
          ? data.filter((item) => Number(item.rating || 0) >= 4).slice(0, 3)
          : [];

        if (highRatedFeedbacks.length > 0) {
          setCustomerReviews(highRatedFeedbacks.map(mapFeedbackToReview));
        }
      } catch {
        setCustomerReviews([]);
      }
    };

    loadHomepageSections();
  }, []);

  useEffect(() => {
    const loadCartCount = async () => {
      if (!token) {
        setCartCount(0);
        return;
      }

      try {
        const items = await getCartItems(token);
        const totalQuantity = Array.isArray(items)
          ? items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
          : 0;
        setCartCount(totalQuantity);
      } catch {
        setCartCount(0);
      }
    };

    loadCartCount();
  }, [token]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const updateComboSearch = (event) => {
    const { name, value } = event.target;
    setComboSearch((current) => ({ ...current, [name]: value }));
  };

  const updateReviewForm = (event) => {
    const { name, value } = event.target;
    setReviewForm((current) => ({ ...current, [name]: value }));
  };

  const updateReviewPhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setReviewForm((current) => ({ ...current, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const submitReview = async (event) => {
    event.preventDefault();

    if (!user || !token) {
      setReviewMessage("Bạn cần đăng nhập trước khi gửi đánh giá.");
      onRequestAuth?.("login");
      return;
    }

    const trimmedName = reviewForm.name.trim();
    const trimmedContent = reviewForm.content.trim();
    const trimmedTour = reviewForm.tour.trim();

    if (!trimmedName || trimmedContent.length < 10) {
      setReviewMessage("Vui lòng nhập họ tên và nội dung đánh giá tối thiểu 10 ký tự.");
      return;
    }

    setIsReviewSubmitting(true);
    setReviewMessage("");

    try {
      await sendFeedback({
        full_name: trimmedName,
        email_or_phone: user.email || user.phone,
        feedback_type: trimmedTour || "Đánh giá từ homepage",
        rating: Number(reviewForm.rating),
        content: trimmedContent
      });

      setReviewForm({
        name: "",
        tour: "",
        rating: "5",
        content: "",
        photo: ""
      });
      setReviewMessage("Đã gửi đánh giá. Bài đánh giá sẽ hiển thị sau khi admin duyệt.");
    } catch (error) {
      setReviewMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsReviewSubmitting(false);
    }
  };

  const markImageAsFailed = (src) => {
    setFailedImages((current) => ({ ...current, [src]: true }));
  };

  const openFeaturedTours = () => {
    onTourPage?.({ view: "featured" });
  };

  const openHotDeals = () => {
    onTourPage?.({ view: "deals" });
  };

  const openTourKeyword = (keyword) => {
    onTourPage?.({ filters: { keyword } });
  };

  const openRegionTours = (region) => {
    onTourPage?.({ filters: { region } });
  };

  const openHotelKeyword = (keyword) => {
    onHotelPage?.({ filters: { keyword } });
  };

  const openNewsKeyword = (keyword) => {
    onNewsPage?.({ filters: { keyword } });
  };

  const openVehicleKeyword = (keyword) => {
    onVehiclePage?.({ filters: { type: keyword } });
  };

  const openProductKeyword = (keyword) => {
    onShopPage?.({ filters: { keyword } });
  };

  const routeKeywordSearch = (keyword) => {
    const searchKeyword = keyword.trim();
    if (!searchKeyword) return;

    const normalizedKeyword = normalizeSearchText(searchKeyword);

    if (/(khach san|resort|hotel|phong|luu tru)/.test(normalizedKeyword)) {
      openHotelKeyword(searchKeyword);
      return;
    }

    if (/(thue xe|xe|o to|oto|dua don|san bay|cho)/.test(normalizedKeyword)) {
      openVehicleKeyword(searchKeyword);
      return;
    }

    if (/(shop|vali|sim|goi co|balo|ao mua|o cam|kem chong nang|san pham)/.test(normalizedKeyword)) {
      openProductKeyword(searchKeyword);
      return;
    }

    if (/(tin|cam nang|kinh nghiem|su kien|visa|du lich xanh)/.test(normalizedKeyword)) {
      openNewsKeyword(searchKeyword);
      return;
    }

    openTourKeyword(searchKeyword);
  };

  const submitHomeSearch = (event) => {
    event.preventDefault();
    routeKeywordSearch(homeSearch);
  };

  const submitComboSearch = (event) => {
    event.preventDefault();

    const roomKeywords = {
      standard: "khách sạn",
      deluxe: "khách sạn deluxe",
      family: "khách sạn gia đình",
      suite: "resort"
    };

    openHotelKeyword(roomKeywords[comboSearch.roomType] || "khách sạn");
  };

  const openComboPackage = (combo) => {
    const normalizedTitle = normalizeSearchText(combo.title);

    if (normalizedTitle.includes("khach san") || normalizedTitle.includes("nghi duong")) {
      openHotelKeyword(combo.title);
      return;
    }

    if (normalizedTitle.includes("team") || normalizedTitle.includes("gia dinh") || normalizedTitle.includes("trang mat")) {
      openTourKeyword(combo.title);
      return;
    }

    onShopPage?.();
  };

  const renderMainBanner = () => (
    <>
      <div className="hero-landscape">
        <div className="sun"></div>
        <div className="cloud cloud-one"></div>
        <div className="cloud cloud-two"></div>
        <div className="mountain mountain-left"></div>
        <div className="mountain mountain-right"></div>
        <div className="rice-field"></div>
        <div className="water"></div>
      </div>

      <div className="hero-copy">
        <p>Việt Nam đa sắc</p>
        <h1>Hè bắt nhịp vui</h1>
        <div className="paint-stroke"></div>
        <div className="contact-line">1900 1616 | vietexplore.com.vn</div>
      </div>

      <div className="tour-grid">
        {tours.map((tour) => (
          <article className={`price-card ${tour.accent || "orange"}`} key={tour.id || tour.title} onClick={() => openTourKeyword(tour.title)}>
            <span>Chỉ từ</span>
            <h2>{tour.title}</h2>
            <strong>{formatTourPrice(tour.price)}</strong>
          </article>
        ))}
      </div>
    </>
  );

  return (
    <main className="page-shell">
      <section className="site-frame">
        <header className="top-bar">
          <div className="hotline">
            <span>Hotline:</span>
            <strong>(+84)3328623316</strong>
            
          </div>

          <form
            className="search-box"
            aria-label="Tìm kiếm điểm đến"
            onSubmit={submitHomeSearch}
          >
            <span className="search-icon">⌕</span>
            <input
              value={homeSearch}
              onChange={(event) => setHomeSearch(event.target.value)}
              placeholder="Bạn muốn đi du lịch ở đâu?"
            />
          </form>

          <div className="quick-actions">
            <button type="button" onClick={onFeedbackPage}>▤ Phiếu góp ý</button>
            <AccountButton user={user} onAccount={onAccount} onLogout={onLogout} onRequestAuth={onRequestAuth} />
            <button type="button" className="cart" aria-label="Giỏ hàng" onClick={onCartPage}>
              🛒
              {cartCount > 0 && <span>{cartCount > 99 ? "99+" : cartCount}</span>}
            </button>
          </div>
        </header>

        <nav className="nav-bar" aria-label="Điều hướng chính">
          <a href="#" className="logo" aria-label="VietExplore">
            <img className="logo-mark" src={cloverLogo} alt="" aria-hidden="true" />
            <span>
              <strong>VietExplore</strong>
              <small>Travel website</small>
            </span>
          </a>

          <div className="nav-links">
            {menuItems.map((item) => (
              <a
                href="#"
                key={item}
                className={item === "Tour" ? "active" : ""}
                onClick={(event) => {
                  if (item === "Tour") {
                    event.preventDefault();
                    onTourPage?.();
                  }

                  if (item === "Khách sạn") {
                    event.preventDefault();
                    onHotelPage?.();
                  }

                  if (item === "Thuê xe") {
                    event.preventDefault();
                    onVehiclePage?.();
                  }

                  if (item === "Shop du lịch") {
                    event.preventDefault();
                    onShopPage?.();
                  }

                  if (item === "Tin & sự kiện") {
                    event.preventDefault();
                    onNewsPage?.();
                  }
                }}
              >
                {item}
              </a>
            ))}
          </div>

          <button className="menu-button" type="button" aria-label="Mở menu">
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        <section className="hero" aria-label="Khuyến mãi tour du lịch Việt Nam">
          <button
            className="slider-arrow left"
            type="button"
            aria-label="Slide trước"
            onClick={() => setActiveSlide((current) => (current - 1 + heroSlides.length) % heroSlides.length)}
          >
            ‹
          </button>
          <button
            className="slider-arrow right"
            type="button"
            aria-label="Slide sau"
            onClick={() => setActiveSlide((current) => (current + 1) % heroSlides.length)}
          >
            ›
          </button>

          <div className="slides">
            {heroSlides.map((slide, index) => (
              <article
                className={`slide ${slide.type} ${index === activeSlide ? "active" : ""}`}
                aria-hidden={index !== activeSlide}
                key={slide.label}
              >
                {slide.type === "main" || failedImages[slide.src] ? (
                  renderMainBanner()
                ) : (
                  <img
                    className="slide-image"
                    src={slide.src}
                    alt={slide.label}
                    onError={() => markImageAsFailed(slide.src)}
                  />
                )}
              </article>
            ))}
          </div>

          <div className="dots">
            {heroSlides.map((slide, index) => (
              <button
                type="button"
                key={slide.label}
                className={index === activeSlide ? "selected" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Chuyển đến ${slide.label}`}
              ></button>
            ))}
          </div>
        </section>

        <section className="featured-tours" aria-labelledby="featured-tours-title">
          <div className="section-heading">
            <h2 id="featured-tours-title">Tour nổi bật hôm nay</h2>
            <span>Gợi ý cho bạn</span>
          </div>

          <div className="featured-tour-grid">
            {featuredTourList.map((tour) => (
              <article className="featured-tour-card" key={tour.title}>
                <img className="featured-tour-image" src={tour.image} alt={tour.title} />
                <div className="featured-tour-content">
                  <h3>{tour.title}</h3>
                  <div className="featured-tour-rating" aria-label={`Đánh giá ${tour.rating}`}>
                    {tour.rating}
                  </div>
                  <p className="featured-tour-date">{tour.nextDate}</p>
                  <strong>{tour.price}</strong>
                  <div className="featured-tour-actions">
                    <button type="button" className="secondary-action" onClick={() => openTourKeyword(tour.title)}>
                      Xem chi tiết
                    </button>
                    <button type="button" className="primary-action" onClick={openFeaturedTours}>
                      Đặt ngay
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="last-minute-deals" aria-labelledby="last-minute-title">
          <div className="deal-hero">
            <div className="deal-copy">
              <span>Khuyến mãi / Tour giờ chót</span>
              <h2 id="last-minute-title">Flash Sale Du Lịch Hè</h2>
              <p>Giảm đến 30% cho tour biển đảo, tour còn ít chỗ và lịch khởi hành gần.</p>
            </div>

            <div className="countdown-panel" aria-label="Thời gian khuyến mãi còn lại">
              <span>Kết thúc sau</span>
              <div className="countdown-list">
                <strong>{formatTimePart(countdown.days)}</strong>
                <small>ngày</small>
                <strong>{formatTimePart(countdown.hours)}</strong>
                <small>giờ</small>
                <strong>{formatTimePart(countdown.minutes)}</strong>
                <small>phút</small>
              </div>
            </div>
          </div>

          <div className="deal-grid">
            {promotionTourList.map((tour) => (
              <article className="deal-card" key={tour.title} onClick={openHotDeals}>
                <div className="deal-image-wrap">
                  <img src={tour.image} alt={tour.title} />
                  <span>{tour.discount}</span>
                </div>
                <div className="deal-card-content">
                  <div className="deal-status">{tour.status}</div>
                  <h3>{tour.title}</h3>
                  <p>{tour.departure}</p>
                  <div className="deal-price">
                    <strong>{tour.price}</strong>
                    <del>{tour.oldPrice}</del>
                  </div>
                  <button type="button">Đặt ngay</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="destinations" aria-labelledby="destinations-title">
          <div className="section-heading destinations-heading">
            <h2 id="destinations-title">Khám phá điểm đến</h2>
            <span>Chọn vùng bạn muốn trải nghiệm</span>
          </div>

          <div className="destination-region-list">
            {destinationRegions.map((region) => (
              <section className="destination-region" aria-labelledby={`region-${region.name}`} key={region.name}>
                <h3 id={`region-${region.name}`} onClick={() => openRegionTours(region.name)}>{region.name}</h3>
                <div className="destination-grid">
                  {region.places.map((place) => (
                    <article className="destination-card" key={`${region.name}-${place.name}`} onClick={() => openTourKeyword(place.name)}>
                      <img src={place.image} alt={place.name} />
                      <div className="destination-info">
                        <strong>{place.name}</strong>
                        <span>{place.tours} tour</span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>

        <section className="travel-combos" aria-labelledby="combo-title">
          <div className="section-heading combo-heading">
            <h2 id="combo-title">Combo du lịch</h2>
            <span>Gói vé máy bay, khách sạn và nghỉ dưỡng theo nhu cầu</span>
          </div>

          <form className="combo-search" aria-label="Tìm combo du lịch" onSubmit={submitComboSearch}>
            <label>
              <span>Ngày đi</span>
              <input type="date" name="travelDate" value={comboSearch.travelDate} onChange={updateComboSearch} />
            </label>

            <label>
              <span>Số người</span>
              <input
                type="number"
                name="travelers"
                min="1"
                max="50"
                value={comboSearch.travelers}
                onChange={updateComboSearch}
              />
            </label>

            <label>
              <span>Loại phòng</span>
              <select name="roomType" value={comboSearch.roomType} onChange={updateComboSearch}>
                <option value="standard">Phòng tiêu chuẩn</option>
                <option value="deluxe">Phòng deluxe</option>
                <option value="family">Phòng gia đình</option>
                <option value="suite">Suite nghỉ dưỡng</option>
              </select>
            </label>

            <label>
              <span>Điểm khởi hành</span>
              <select name="departure" value={comboSearch.departure} onChange={updateComboSearch}>
                <option>TP. Hồ Chí Minh</option>
                <option>Hà Nội</option>
                <option>Đà Nẵng</option>
                <option>Cần Thơ</option>
              </select>
            </label>

            <button type="submit">Tìm combo</button>
          </form>

          <div className="combo-grid">
            {comboPackages.map((combo) => (
              <article className="combo-card" key={combo.title} onClick={() => openComboPackage(combo)}>
                <img src={combo.image} alt={combo.title} />
                <div className="combo-card-content">
                  <span>{combo.tag}</span>
                  <h3>{combo.title}</h3>
                  <p>{combo.description}</p>
                  <strong>{combo.price}</strong>
                  <button type="button">Xem gói combo</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="why-choose" aria-labelledby="why-choose-title">
          <div className="why-panel">
            <div className="why-copy">
              <span>Cam kết dịch vụ</span>
              <h2 id="why-choose-title">Vì sao chọn VietExplore?</h2>
              <p>
                Mỗi tour được tư vấn theo nhu cầu thực tế, báo giá rõ ràng trước khi đặt và có người phụ trách hỗ trợ
                trong suốt hành trình.
              </p>
              <div className="why-contact">
                <span>Hotline</span>
                <strong>(+84)3328623316</strong>
              </div>
            </div>

            <div className="trust-list">
              {trustBenefits.map((benefit) => (
                <article className="trust-row" key={benefit.title}>
                  <span className="trust-number" aria-hidden="true">
                    {benefit.code}
                  </span>
                  <div>
                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="customer-reviews" aria-labelledby="customer-reviews-title">
          <div className="section-heading reviews-heading">
            <h2 id="customer-reviews-title">Đánh giá từ khách hàng</h2>
            <span>Cảm nhận thật sau mỗi hành trình</span>
          </div>

          <div className="reviews-layout">
            <div className="review-list">
              {customerReviews.length === 0 && (
                <article className="review-card review-empty-card">
                  <div className="review-card-body">
                    <div className="review-profile">
                      <img className="review-avatar" src="/slides/h4.png" alt="VietExplore" />
                      <div>
                        <strong>Chưa có đánh giá được duyệt</strong>
                        <span>VietExplore</span>
                      </div>
                    </div>
                    <p>Những đánh giá của khách hàng sẽ hiển thị tại đây sau khi admin kiểm duyệt.</p>
                  </div>
                </article>
              )}
              {customerReviews.map((review) => (
                <article className="review-card" key={`${review.name}-${review.content}`}>
                  <img className="review-trip-photo" src={review.photo} alt={`Ảnh chuyến đi của ${review.name}`} />
                  <div className="review-card-body">
                    <div className="review-profile">
                      <img className="review-avatar" src={review.avatar} alt={review.name} />
                      <div>
                        <strong>{review.name}</strong>
                        <span>{review.tour}</span>
                      </div>
                    </div>
                    <div className="review-stars" aria-label={`${review.rating} sao`}>
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </div>
                    <p>“{review.content}”</p>
                  </div>
                </article>
              ))}
            </div>

            <form className="review-form" aria-label="Đăng đánh giá tour" onSubmit={submitReview}>
              <div className="review-form-heading">
                <h3>Chia sẻ trải nghiệm của bạn</h3>
                <p>Khách đã đi tour có thể chấm sao, viết nhận xét và tải ảnh chuyến đi.</p>
              </div>

              <label>
                <span>Họ tên</span>
                <input name="name" value={reviewForm.name} onChange={updateReviewForm} placeholder="Nguyễn Văn A" />
              </label>

              <label>
                <span>Tên tour đã đi</span>
                <input
                  name="tour"
                  value={reviewForm.tour}
                  onChange={updateReviewForm}
                  placeholder="Đà Nẵng - Hội An 3N2Đ"
                />
              </label>

              <label>
                <span>Số sao</span>
                <select name="rating" value={reviewForm.rating} onChange={updateReviewForm}>
                  <option value="5">★★★★★ - Rất hài lòng</option>
                  <option value="4">★★★★☆ - Hài lòng</option>
                  <option value="3">★★★☆☆ - Tạm ổn</option>
                  <option value="2">★★☆☆☆ - Cần cải thiện</option>
                  <option value="1">★☆☆☆☆ - Không hài lòng</option>
                </select>
              </label>

              <label>
                <span>Nội dung đánh giá</span>
                <textarea
                  name="content"
                  value={reviewForm.content}
                  onChange={updateReviewForm}
                  rows="4"
                  placeholder="Tour rất vui, hướng dẫn viên nhiệt tình..."
                ></textarea>
              </label>

              <label className="review-upload">
                <span>Ảnh chuyến đi</span>
                <input type="file" accept="image/*" onChange={updateReviewPhoto} />
              </label>

              {reviewForm.photo && <img className="review-photo-preview" src={reviewForm.photo} alt="Ảnh xem trước" />}

              {reviewMessage && <p className="tour-message">{reviewMessage}</p>}

              <button type="submit" disabled={isReviewSubmitting}>
                {isReviewSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
              </button>
            </form>
          </div>
        </section>

        <section className="travel-guides" aria-labelledby="travel-guides-title">
          <div className="section-heading guides-heading">
            <h2 id="travel-guides-title">Cẩm nang du lịch</h2>
            <span>Kinh nghiệm, hồ sơ và mẹo chuẩn bị trước chuyến đi</span>
          </div>

          <div className="guide-grid">
            {guideList.map((guide) => (
              <article className="guide-card" key={guide.title} onClick={() => openNewsKeyword(guide.title)}>
                <img src={guide.image} alt={guide.title} onError={(event) => { event.currentTarget.src = "/slides/camnang.jpg"; }} />
                <div className="guide-card-content">
                  <div className="guide-meta">
                    <span>{guide.category}</span>
                    <small>{guide.readTime}</small>
                  </div>
                  <h3>{guide.title}</h3>
                  <p>{guide.excerpt}</p>
                  <button type="button">Đọc tiếp</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="#" className="footer-logo" aria-label="VietExplore">
                <img src={cloverLogo} alt="" aria-hidden="true" />
                <span>
                  <strong>VietExplore</strong>
                  <small>Travel website</small>
                </span>
              </a>
              <p>Công ty du lịch VietExplore chuyên tour trong nước, quốc tế, combo nghỉ dưỡng và dịch vụ uy tín.</p>
            </div>

            <div className="footer-column">
              <h3>Liên hệ</h3>
              <ul>
                <li>Hotline: (+84)3328623316</li>
                <li>Email: contact@vietexplore.com.vn</li>
                <li>Địa chỉ: 144 Kiều Phú, Quốc Oai, TP. Hà Nội</li>
              </ul>
            </div>

            <div className="footer-column">
              <h3>Chính sách</h3>
              <ul>
                <li><a href="#">Chính sách đặt tour</a></li>
                <li><a href="#">Chính sách hoàn hủy</a></li>
                <li><a href="#">Điều khoản thanh toán</a></li>
              </ul>
            </div>

            <div className="footer-column">
              <h3>Kết nối</h3>
              <ul>
                <li>Fanpage Facebook: VietExplore Travel</li>
                <li>Zalo: 03328623316</li>
                <li>Phương thức thanh toán: chuyển khoản, ví điện tử, đặt cọc</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 VietExplore. Bản quyền website thuộc VietExplore Travel.</span>
            <span>Thiết kế cho trải nghiệm đặt tour nhanh, rõ ràng và an toàn.</span>
          </div>
        </footer>
      </section>
    </main>
  );
}

export default HomePage;
