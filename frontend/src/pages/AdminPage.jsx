import { useEffect, useMemo, useState } from "react";
import cloverLogo from "../assets/clover-logo.svg";
import {
  createAdminResource,
  deleteAdminResource,
  deleteAdminUser,
  getAdminDashboard,
  getAdminFeedbacks,
  getAdminOrderById,
  getAdminOrders,
  getAdminResource,
  getAdminUsers,
  resetAdminUserPassword,
  uploadAdminImage,
  updateAdminFeedbackStatus,
  updateAdminOrderStatus,
  updateAdminResource
} from "../services/adminService.js";
import {
  getAdminChatConversations,
  getAdminChatMessages,
  sendAdminChatMessage
} from "../services/chatService.js";
import { renderLinkedText } from "../utils/linkifyText.jsx";

const adminMenu = [
  { key: "dashboard", label: "Dashboard" },
  { key: "tours", label: "Quản lý tour" },
  { key: "hotels", label: "Quản lý khách sạn" },
  { key: "vehicles", label: "Quản lý thuê xe" },
  { key: "products", label: "Quản lý shop" },
  { key: "news", label: "Quản lý tin tức" },
  { key: "orders", label: "Quản lý đơn hàng" },
  { key: "chats", label: "Chat khách hàng" },
  { key: "feedbacks", label: "Góp ý khách hàng" },
  { key: "users", label: "Người dùng" }
];

const adminMenuView = [
  { key: "dashboard", label: "Tổng quan", icon: "▦" },
  { key: "users", label: "Người dùng", icon: "♙" },
  { key: "orders", label: "Đơn hàng", icon: "▤" },
  { key: "chats", label: "Chat", icon: "✦" },
  { key: "tours", label: "Quản lý tour", icon: "⌖" },
  { key: "hotels", label: "Khách sạn", icon: "▣" },
  { key: "vehicles", label: "Thuê xe", icon: "▥" },
  { key: "products", label: "Shop du lịch", icon: "◈" },
  { key: "news", label: "Tin tức", icon: "☰" },
  { key: "feedbacks", label: "Góp ý", icon: "✉" }
];

const resourceConfigs = {
  tours: {
    resource: "tours",
    label: "tour",
    titleField: "title",
    subtitleField: "location",
    imageFallback: "/slides/tour.png",
    fields: [
      { name: "title", label: "Tên tour", required: true },
      { name: "slug", label: "Slug" },
      { name: "location", label: "Địa điểm", required: true },
      { name: "region", label: "Khu vực" },
      { name: "category", label: "Loại tour" },
      { name: "duration", label: "Thời gian" },
      { name: "departure", label: "Khởi hành" },
      { name: "price", label: "Giá", type: "number", required: true },
      { name: "old_price", label: "Giá cũ", type: "number" },
      { name: "image", label: "Ảnh" },
      { name: "rating", label: "Đánh giá", type: "number", step: "0.1", defaultValue: "5" },
      { name: "available_slots", label: "Số chỗ", type: "number", defaultValue: "20" },
      { name: "is_featured", label: "Tour nổi bật", type: "checkbox", defaultValue: false },
      { name: "is_hot_deal", label: "Tour khuyến mãi", type: "checkbox", defaultValue: false },
      { name: "description", label: "Mô tả", type: "textarea", wide: true },
      { name: "itinerary", label: "Lịch trình", type: "textarea", wide: true }
    ],
    columns: [
      { label: "Tour", render: (item) => item.title },
      { label: "Khu vực", render: (item) => item.region || "Chưa cập nhật" },
      { label: "Loại", render: (item) => item.category || "Chưa cập nhật" },
      { label: "Giá", render: (item) => formatCurrency(item.price) }
    ]
  },
  hotels: {
    resource: "hotels",
    label: "khách sạn",
    titleField: "name",
    subtitleField: "city",
    imageFallback: "/images/hotels/1.png",
    fields: [
      { name: "name", label: "Tên khách sạn", required: true },
      { name: "slug", label: "Slug" },
      { name: "city", label: "Thành phố" },
      { name: "address", label: "Địa chỉ" },
      { name: "price_per_night", label: "Giá mỗi đêm", type: "number", required: true },
      { name: "star", label: "Số sao", type: "number", defaultValue: "3" },
      { name: "image", label: "Ảnh" },
      { name: "rating", label: "Đánh giá", type: "number", step: "0.1", defaultValue: "5" },
      { name: "amenities", label: "Tiện ích", type: "textarea", wide: true },
      { name: "description", label: "Mô tả", type: "textarea", wide: true }
    ],
    columns: [
      { label: "Khách sạn", render: (item) => item.name },
      { label: "Thành phố", render: (item) => item.city || "Chưa cập nhật" },
      { label: "Sao", render: (item) => `${item.star || 0} sao` },
      { label: "Giá/đêm", render: (item) => formatCurrency(item.price_per_night) }
    ]
  },
  vehicles: {
    resource: "vehicles",
    label: "xe",
    titleField: "vehicle_type",
    subtitleField: "seats",
    imageFallback: "/slides/tour3.png",
    fields: [
      { name: "vehicle_type", label: "Loại xe", required: true },
      { name: "seats", label: "Số chỗ", type: "number", required: true },
      { name: "price_per_day", label: "Giá mỗi ngày", type: "number", required: true },
      { name: "image", label: "Ảnh" },
      { name: "description", label: "Mô tả", type: "textarea", wide: true }
    ],
    columns: [
      { label: "Loại xe", render: (item) => item.vehicle_type },
      { label: "Số chỗ", render: (item) => item.seats },
      { label: "Giá/ngày", render: (item) => formatCurrency(item.price_per_day) }
    ]
  },
  products: {
    resource: "products",
    label: "sản phẩm",
    titleField: "name",
    subtitleField: "category",
    imageFallback: "/images/products/1.png",
    fields: [
      { name: "name", label: "Tên sản phẩm", required: true },
      { name: "slug", label: "Slug" },
      { name: "category", label: "Danh mục" },
      { name: "price", label: "Giá", type: "number", required: true },
      { name: "stock", label: "Tồn kho", type: "number", defaultValue: "0" },
      { name: "image", label: "Ảnh" },
      { name: "description", label: "Mô tả", type: "textarea", wide: true }
    ],
    columns: [
      { label: "Sản phẩm", render: (item) => item.name },
      { label: "Danh mục", render: (item) => item.category || "Chưa cập nhật" },
      { label: "Giá", render: (item) => formatCurrency(item.price) },
      { label: "Tồn kho", render: (item) => item.stock ?? 0 }
    ]
  },
  news: {
    resource: "news",
    label: "tin tức",
    titleField: "title",
    subtitleField: "category",
    imageFallback: "/slides/camnang.jpg",
    fields: [
      { name: "title", label: "Tiêu đề", required: true },
      { name: "slug", label: "Slug" },
      { name: "category", label: "Danh mục" },
      { name: "image", label: "Ảnh" },
      { name: "summary", label: "Tóm tắt", type: "textarea", wide: true },
      { name: "content", label: "Nội dung", type: "textarea", wide: true }
    ],
    columns: [
      { label: "Tin tức", render: (item) => item.title },
      { label: "Danh mục", render: (item) => item.category || "Chưa cập nhật" },
      { label: "Ngày tạo", render: (item) => formatDate(item.created_at) }
    ]
  }
};

const resourceFormSections = {
  tours: [
    {
      title: "Thông tin chính",
      description: "Tên tour, đường dẫn và khu vực hiển thị trên website.",
      fields: ["title", "slug", "location", "region"]
    },
    {
      title: "Phân loại và lịch trình",
      description: "Nhóm tour, thời gian, điểm khởi hành và số chỗ còn lại.",
      fields: ["category", "duration", "departure", "available_slots"]
    },
    {
      title: "Giá và hiển thị",
      description: "Giá bán, giá cũ, đánh giá và trạng thái nổi bật/khuyến mãi.",
      variant: "pricing",
      fields: ["price", "old_price", "rating", "is_featured", "is_hot_deal"]
    },
    {
      title: "Ảnh tour",
      description: "Nhập URL ảnh hoặc chọn file ảnh từ máy tính để upload.",
      variant: "media",
      fields: ["image"]
    },
    {
      title: "Nội dung tour",
      description: "Mô tả ngắn gọn và lịch trình chi tiết cho trang tour.",
      variant: "content",
      fields: ["description", "itinerary"]
    }
  ],
  hotels: [
    {
      title: "Thông tin khách sạn",
      description: "Tên, slug, thành phố và địa chỉ hiển thị cho khách hàng.",
      fields: ["name", "slug", "city", "address"]
    },
    {
      title: "Giá và đánh giá",
      description: "Thiết lập giá mỗi đêm, số sao và điểm đánh giá.",
      variant: "pricing",
      fields: ["price_per_night", "star", "rating"]
    },
    {
      title: "Ảnh khách sạn",
      description: "Nhập URL ảnh hoặc chọn file ảnh từ máy tính để upload.",
      variant: "media",
      fields: ["image"]
    },
    {
      title: "Nội dung khách sạn",
      description: "Mô tả dịch vụ và các tiện ích nổi bật của khách sạn.",
      variant: "content",
      fields: ["amenities", "description"]
    }
  ],
  vehicles: [
    {
      title: "Thông tin xe",
      description: "Loại xe, số chỗ và giá thuê mỗi ngày.",
      variant: "pricing",
      fields: ["vehicle_type", "seats", "price_per_day"]
    },
    {
      title: "Ảnh xe",
      description: "Nhập URL ảnh hoặc chọn file ảnh từ máy tính để upload.",
      variant: "media",
      fields: ["image"]
    },
    {
      title: "Mô tả dịch vụ",
      description: "Thông tin tư vấn, tiện nghi và ghi chú khi thuê xe.",
      variant: "content",
      fields: ["description"]
    }
  ],
  products: [
    {
      title: "Thông tin sản phẩm",
      description: "Tên sản phẩm, slug và danh mục trong shop du lịch.",
      fields: ["name", "slug", "category"]
    },
    {
      title: "Giá và tồn kho",
      description: "Thiết lập giá bán và số lượng còn trong kho.",
      variant: "pricing",
      fields: ["price", "stock"]
    },
    {
      title: "Ảnh sản phẩm",
      description: "Nhập URL ảnh hoặc chọn file ảnh từ máy tính để upload.",
      variant: "media",
      fields: ["image"]
    },
    {
      title: "Mô tả sản phẩm",
      description: "Nội dung mô tả dùng cho trang chi tiết sản phẩm.",
      variant: "content",
      fields: ["description"]
    }
  ],
  news: [
    {
      title: "Thông tin bài viết",
      description: "Tiêu đề, slug và danh mục tin tức.",
      fields: ["title", "slug", "category"]
    },
    {
      title: "Ảnh bài viết",
      description: "Nhập URL ảnh hoặc chọn file ảnh từ máy tính để upload.",
      variant: "media",
      fields: ["image"]
    },
    {
      title: "Nội dung bài viết",
      description: "Tóm tắt ngắn và nội dung chi tiết của bài viết.",
      variant: "content",
      fields: ["summary", "content"]
    }
  ]
};

const statusLabels = {
  pending: "Chờ xác nhận",
  awaiting_payment: "Chờ thanh toán",
  paid: "Đã thanh toán",
  confirmed: "Đã xác nhận",
  cancelled: "Đã hủy",
  completed: "Hoàn thành"
};

const statusOptions = ["pending", "awaiting_payment", "paid", "confirmed", "cancelled", "completed"];

const paymentMethodLabels = {
  cash: "Tiền mặt",
  bank_transfer: "Chuyển khoản QR"
};

const feedbackStatusLabels = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối"
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
};

const getDashboardCards = (totals = {}) => [
  { label: "Tổng người dùng", value: totals.users || 0, icon: "♙", accent: "cyan", helper: "Tài khoản khách hàng", trend: "+12.4%" },
  { label: "Tổng tour", value: totals.tours || 0, icon: "⌖", accent: "teal", helper: "Tour đang quản lý", trend: "+8.1%" },
  { label: "Tổng khách sạn", value: totals.hotels || 0, icon: "▣", accent: "violet", helper: "Điểm lưu trú", trend: "+5.6%" },
  { label: "Tổng xe cho thuê", value: totals.vehicles || 0, icon: "▥", accent: "amber", helper: "Dịch vụ vận chuyển", trend: "+3.2%" },
  { label: "Tổng sản phẩm shop", value: totals.products || 0, icon: "◈", accent: "pink", helper: "Sản phẩm du lịch", trend: "+9.8%" },
  { label: "Tổng đơn hàng", value: totals.orders || 0, icon: "▤", accent: "blue", helper: "Đơn đã phát sinh", trend: "+8.1%" },
  { label: "Doanh thu tạm tính", value: formatCurrency(totals.revenue), icon: "$", accent: "gold", helper: "Từ đơn đã thanh toán", trend: "+18.7%", wide: true },
  { label: "Góp ý mới", value: totals.feedbacks || 0, icon: "✉", accent: "green", helper: "Phản hồi khách hàng", trend: "+4.3%" }
];

const dashboardChartPoints = [22, 28, 33, 39, 44, 52, 59, 66, 72, 80, 90, 100];
const dashboardDestinations = [
  { label: "Đà Nẵng", value: 28, color: "#1fb6ff" },
  { label: "Hà Nội", value: 22, color: "#1cc9bc" },
  { label: "Hội An", value: 18, color: "#9b87ff" },
  { label: "Phú Quốc", value: 15, color: "#ffb020" },
  { label: "Nha Trang", value: 12, color: "#f472b6" },
  { label: "Khác", value: 5, color: "#64748b" }
];

const getOrderStatusCards = (counts = {}) => [
  { key: "pending", label: "Đơn hàng chờ xác nhận", value: counts.pending || 0, helper: "Cần admin kiểm tra", icon: "!" },
  { key: "awaiting_payment", label: "Đơn chờ thanh toán QR", value: counts.awaiting_payment || 0, helper: "Khách chưa bấm đã chuyển", icon: "QR" },
  { key: "paid", label: "Đơn đã thanh toán", value: counts.paid || 0, helper: "Đã ghi nhận thanh toán", icon: "$" },
  { key: "cancelled", label: "Đơn đã hủy", value: counts.cancelled || 0, helper: "Đơn không tiếp tục xử lý", icon: "×" },
  { key: "completed", label: "Đơn hoàn thành", value: counts.completed || 0, helper: "Đã hoàn tất dịch vụ", icon: "✓" }
];

const getRevenueItems = (totals = {}) => {
  const breakdown = totals.revenueBreakdown || {};

  return [
    { label: "Tổng doanh thu", value: formatCurrency(totals.revenue), note: "Đơn đã thanh toán hoặc hoàn thành" },
    { label: "Đã thanh toán", value: formatCurrency(breakdown.paid), note: `${breakdown.paidOrders || 0} đơn` },
    { label: "Hoàn thành", value: formatCurrency(breakdown.completed), note: `${breakdown.completedOrders || 0} đơn` },
    { label: "Trung bình mỗi đơn", value: formatCurrency(breakdown.averageOrderValue), note: `${breakdown.revenueOrders || 0} đơn tạo doanh thu` }
  ];
};

const getImportantAlerts = (totals = {}) => {
  const counts = totals.orderStatusCounts || {};

  return [
    {
      key: "pending-orders",
      level: (counts.pending || 0) > 0 ? "warning" : "normal",
      title: "Đơn hàng chờ xác nhận",
      message: `Có ${counts.pending || 0} đơn hàng chờ xác nhận`,
      action: "Kiểm tra đơn hàng",
      targetMenu: "orders"
    },
    {
      key: "qr-orders",
      level: (counts.awaiting_payment || 0) > 0 ? "danger" : "normal",
      title: "Chuyển khoản QR",
      message: `Có ${counts.awaiting_payment || 0} đơn chuyển khoản QR cần kiểm tra`,
      action: "Đối soát thanh toán",
      targetMenu: "orders"
    },
    {
      key: "low-stock-products",
      level: (totals.lowStockProducts || 0) > 0 ? "warning" : "normal",
      title: "Tồn kho thấp",
      message: `Có ${totals.lowStockProducts || 0} sản phẩm sắp hết hàng`,
      action: "Bổ sung sản phẩm",
      targetMenu: "products"
    },
    {
      key: "feedbacks",
      level: (totals.feedbacks || 0) > 0 ? "info" : "normal",
      title: "Góp ý khách hàng",
      message: `Có ${totals.feedbacks || 0} góp ý cần xem`,
      action: "Xem phản hồi",
      targetMenu: "feedbacks"
    }
  ];
};

const getInitialForm = (config) =>
  config.fields.reduce((form, field) => {
    form[field.name] = field.defaultValue ?? (field.type === "checkbox" ? false : "");
    return form;
  }, {});

const mapRecordToForm = (config, record) =>
  config.fields.reduce((form, field) => {
    const value = record[field.name];
    form[field.name] = field.type === "checkbox" ? Boolean(value) : value ?? "";
    return form;
  }, {});

const normalizeForm = (config, form) =>
  config.fields.reduce((payload, field) => {
    const value = form[field.name];

    if (field.type === "checkbox") {
      payload[field.name] = value ? 1 : 0;
    } else if (field.type === "number") {
      payload[field.name] = value === "" ? null : Number(value);
    } else {
      payload[field.name] = value;
    }

    return payload;
  }, {});

const getActiveLabel = (activeMenu) =>
  adminMenuView.find((item) => item.key === activeMenu)?.label || "Admin";

function AdminPage({ user, token, onLogout }) {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [dashboardMessage, setDashboardMessage] = useState("");
  const [isDashboardLoading, setIsDashboardLoading] = useState(false);

  const [resourceState, setResourceState] = useState(() =>
    Object.keys(resourceConfigs).reduce((state, key) => {
      state[key] = {
        items: [],
        form: getInitialForm(resourceConfigs[key]),
        editingId: null,
        loading: false,
        saving: false,
        uploading: false,
        message: "",
        messageType: "success"
      };
      return state;
    }, {})
  );

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderMessage, setOrderMessage] = useState("");
  const [isOrderLoading, setIsOrderLoading] = useState(false);

  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [userMessage, setUserMessage] = useState("");
  const [isUserLoading, setIsUserLoading] = useState(false);
  const [passwordTargetUser, setPasswordTargetUser] = useState(null);
  const [passwordForm, setPasswordForm] = useState({ password: "", confirmPassword: "" });
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);

  const [chatConversations, setChatConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isChatSending, setIsChatSending] = useState(false);
  const adminNowText = new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date());

  const statCards = useMemo(() => {
    const totals = dashboard?.totals || {};
    return getDashboardCards(totals);

    return [
      { label: "Tour", value: totals.tours || 0 },
      { label: "Khách sạn", value: totals.hotels || 0 },
      { label: "Thuê xe", value: totals.vehicles || 0 },
      { label: "Shop", value: totals.products || 0 },
      { label: "Tin tức", value: totals.news || 0 },
      { label: "Đơn hàng", value: totals.orders || 0 },
      { label: "Góp ý", value: totals.feedbacks || 0 },
      { label: "Khách hàng", value: totals.users || 0 },
      { label: "Doanh thu", value: formatCurrency(totals.revenue), wide: true }
    ];
  }, [dashboard]);
  const orderStatusCards = useMemo(
    () => getOrderStatusCards(dashboard?.totals?.orderStatusCounts || {}),
    [dashboard]
  );
  const revenueItems = useMemo(
    () => getRevenueItems(dashboard?.totals || {}),
    [dashboard]
  );
  const importantAlerts = useMemo(
    () => getImportantAlerts(dashboard?.totals || {}),
    [dashboard]
  );

  const updateResource = (key, patch) => {
    setResourceState((current) => ({
      ...current,
      [key]: {
        ...current[key],
        ...patch
      }
    }));
  };

  const loadDashboard = async () => {
    setIsDashboardLoading(true);
    setDashboardMessage("");

    try {
      setDashboard(await getAdminDashboard(token));
    } catch (error) {
      setDashboardMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsDashboardLoading(false);
    }
  };

  const loadResource = async (key) => {
    const config = resourceConfigs[key];
    updateResource(key, { loading: true, message: "" });

    try {
      const data = await getAdminResource(token, config.resource);
      updateResource(key, { items: Array.isArray(data) ? data : [] });
    } catch (error) {
      updateResource(key, {
        messageType: "error",
        message: error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message
      });
    } finally {
      updateResource(key, { loading: false });
    }
  };

  const loadOrders = async () => {
    setIsOrderLoading(true);
    setOrderMessage("");

    try {
      const data = await getAdminOrders(token);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      setOrderMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsOrderLoading(false);
    }
  };

  const loadOrderDetail = async (orderId) => {
    try {
      setSelectedOrder(await getAdminOrderById(token, orderId));
    } catch (error) {
      setOrderMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const loadFeedbacks = async () => {
    setIsFeedbackLoading(true);
    setFeedbackMessage("");

    try {
      const data = await getAdminFeedbacks(token);
      setFeedbacks(Array.isArray(data) ? data : []);
    } catch (error) {
      setFeedbackMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsFeedbackLoading(false);
    }
  };

  const changeFeedbackStatus = async (feedback, status) => {
    try {
      await updateAdminFeedbackStatus(token, feedback.id, status);
      setFeedbackMessage("Cập nhật trạng thái đánh giá thành công.");
      await loadFeedbacks();
    } catch (error) {
      setFeedbackMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const loadUsers = async () => {
    setIsUserLoading(true);
    setUserMessage("");

    try {
      const data = await getAdminUsers(token);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      setUserMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsUserLoading(false);
    }
  };

  const loadChatConversations = async ({ silent = false } = {}) => {
    if (!silent) setIsChatLoading(true);
    setChatMessage("");

    try {
      const data = await getAdminChatConversations(token);
      const conversations = Array.isArray(data) ? data : [];
      setChatConversations(conversations);

      if (!selectedChat && conversations.length > 0) {
        await loadChatMessages(conversations[0].id);
      }
    } catch (error) {
      setChatMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      if (!silent) setIsChatLoading(false);
    }
  };

  const loadChatMessages = async (conversationId) => {
    setChatMessage("");

    try {
      const data = await getAdminChatMessages(token, conversationId);
      setSelectedChat(data.conversation);
      setChatMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (error) {
      setChatMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  useEffect(() => {
    if (activeMenu === "dashboard") loadDashboard();
    if (resourceConfigs[activeMenu]) loadResource(activeMenu);
    if (activeMenu === "orders") loadOrders();
    if (activeMenu === "feedbacks") loadFeedbacks();
    if (activeMenu === "users") loadUsers();
    if (activeMenu === "chats") loadChatConversations();
  }, [activeMenu, token]);

  useEffect(() => {
    if (activeMenu !== "chats") return undefined;

    const interval = window.setInterval(() => {
      loadChatConversations({ silent: true });
      if (selectedChat?.id) {
        loadChatMessages(selectedChat.id);
      }
    }, 5000);

    return () => window.clearInterval(interval);
  }, [activeMenu, selectedChat?.id, token]);

  const handleFormChange = (key, event) => {
    const { name, type, checked, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;
    updateResource(key, {
      form: {
        ...resourceState[key].form,
        [name]: nextValue
      }
    });
  };

  const uploadResourceImage = async (key, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    updateResource(key, {
      uploading: true,
      message: ""
    });

    try {
      const result = await uploadAdminImage(token, resourceConfigs[key].resource, file);
      updateResource(key, {
        form: {
          ...resourceState[key].form,
          image: result.url
        },
        messageType: "success",
        message: `Upload anh ${resourceConfigs[key].label} thanh cong.`
      });
    } catch (error) {
      updateResource(key, {
        messageType: "error",
        message: error.message === "Failed to fetch" ? "Khong the ket noi may chu." : error.message
      });
    } finally {
      updateResource(key, { uploading: false });
      event.target.value = "";
    }
  };

  const resetResourceForm = (key) => {
    updateResource(key, {
      form: getInitialForm(resourceConfigs[key]),
      editingId: null,
      message: ""
    });
  };

  const submitResource = async (key, event) => {
    event.preventDefault();

    const config = resourceConfigs[key];
    const state = resourceState[key];
    updateResource(key, { saving: true, message: "" });

    try {
      const payload = normalizeForm(config, state.form);

      if (state.editingId) {
        await updateAdminResource(token, config.resource, state.editingId, payload);
        updateResource(key, { messageType: "success", message: `Cập nhật ${config.label} thành công.` });
      } else {
        await createAdminResource(token, config.resource, payload);
        updateResource(key, { messageType: "success", message: `Thêm ${config.label} thành công.` });
      }

      updateResource(key, {
        form: getInitialForm(config),
        editingId: null
      });
      await loadResource(key);
    } catch (error) {
      updateResource(key, {
        messageType: "error",
        message: error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message
      });
    } finally {
      updateResource(key, { saving: false });
    }
  };

  const editResource = (key, item) => {
    updateResource(key, {
      editingId: item.id,
      form: mapRecordToForm(resourceConfigs[key], item),
      message: ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeResource = async (key, item) => {
    const config = resourceConfigs[key];
    const title = item[config.titleField] || `#${item.id}`;
    const confirmed = window.confirm(`Bạn có chắc muốn xóa ${config.label} "${title}" không?`);

    if (!confirmed) return;

    try {
      await deleteAdminResource(token, config.resource, item.id);
      updateResource(key, {
        messageType: "success",
        message: `Xóa ${config.label} thành công.`
      });
      await loadResource(key);
    } catch (error) {
      updateResource(key, {
        messageType: "error",
        message: error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message
      });
    }
  };

  const changeOrderStatus = async (order, status) => {
    try {
      await updateAdminOrderStatus(token, order.id, status);
      setOrderMessage("Cập nhật trạng thái đơn hàng thành công.");
      await loadOrders();
      if (selectedOrder?.id === order.id) {
        await loadOrderDetail(order.id);
      }
    } catch (error) {
      setOrderMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const openPasswordModal = (item) => {
    if (item.role === "admin") {
      setUserMessage("Không đặt lại mật khẩu tài khoản admin tại đây.");
      return;
    }

    setPasswordTargetUser(item);
    setPasswordForm({ password: "", confirmPassword: "" });
    setUserMessage("");
  };

  const closePasswordModal = () => {
    setPasswordTargetUser(null);
    setPasswordForm({ password: "", confirmPassword: "" });
    setIsPasswordSaving(false);
  };

  const submitUserPassword = async (event) => {
    event.preventDefault();

    if (!passwordTargetUser) return;

    if (passwordForm.password.length < 6) {
      setUserMessage("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (passwordForm.password !== passwordForm.confirmPassword) {
      setUserMessage("Mật khẩu nhập lại không khớp.");
      return;
    }

    setIsPasswordSaving(true);

    try {
      await resetAdminUserPassword(token, passwordTargetUser.id, passwordForm.password);
      setUserMessage(`Đã đặt lại mật khẩu cho ${passwordTargetUser.email}.`);
      closePasswordModal();
    } catch (error) {
      setUserMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsPasswordSaving(false);
    }
  };

  const removeUser = async (item) => {
    if (item.role === "admin") {
      setUserMessage("Không thể xóa tài khoản admin.");
      return;
    }

    const confirmed = window.confirm(`Bạn có chắc muốn xóa tài khoản ${item.email} không?`);
    if (!confirmed) return;

    try {
      await deleteAdminUser(token, item.id);
      setUserMessage(`Đã xóa tài khoản ${item.email}.`);
      await loadUsers();
    } catch (error) {
      setUserMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    }
  };

  const submitAdminChatMessage = async (event) => {
    event.preventDefault();

    const content = chatDraft.trim();
    if (!selectedChat?.id || !content) return;

    setIsChatSending(true);
    setChatMessage("");

    try {
      const sentMessage = await sendAdminChatMessage(token, selectedChat.id, content);
      setChatMessages((current) => [...current, sentMessage]);
      setChatDraft("");
      await loadChatConversations({ silent: true });
    } catch (error) {
      setChatMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
    } finally {
      setIsChatSending(false);
    }
  };

  const renderDashboard = () => (
    <section className="admin-dashboard">
      {isDashboardLoading && <p className="admin-notice">Đang tải thống kê...</p>}
      {dashboardMessage && <p className="admin-notice error">{dashboardMessage}</p>}

      {!isDashboardLoading && !dashboardMessage && (
        <>
          <div className="admin-stat-grid">
            {statCards.map((card) => (
              <article className={card.wide ? "admin-stat-card wide" : "admin-stat-card"} key={card.label}>
                <div className="admin-stat-card-head">
                  <span>{card.label}</span>
                  <em className={`admin-stat-icon ${card.accent}`}>{card.icon}</em>
                </div>
                <strong>{card.value}</strong>
                <small>{card.helper}</small>
                <p><b>{card.trend}</b> so với tháng trước</p>
              </article>
            ))}
          </div>

          <section className="admin-panel admin-alert-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Cảnh báo quan trọng</h2>
                <span>Các việc admin nên kiểm tra trước trong hệ thống</span>
              </div>
            </div>
            <div className="admin-alert-grid">
              {importantAlerts.map((alert) => (
                <button
                  type="button"
                  className={`admin-alert-card ${alert.level}`}
                  key={alert.key}
                  onClick={() => setActiveMenu(alert.targetMenu)}
                >
                  <span>{alert.level === "normal" ? "OK" : "!"}</span>
                  <div>
                    <h3>{alert.title}</h3>
                    <p>{alert.message}</p>
                    <small>{alert.action}</small>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="admin-panel admin-order-watch-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Theo dõi đơn hàng mới</h2>
                <span>Tổng hợp nhanh các trạng thái cần xử lý trong hệ thống</span>
              </div>
            </div>
            <div className="admin-order-watch-grid">
              {orderStatusCards.map((card) => (
                <article className={`admin-order-watch-card ${card.key}`} key={card.key}>
                  <span>{card.icon}</span>
                  <div>
                    <p>{card.label}</p>
                    <strong>{card.value}</strong>
                    <small>{card.helper}</small>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="admin-panel admin-revenue-panel">
            <div className="admin-panel-heading">
              <div>
                <h2>Doanh thu đơn hàng</h2>
                <span>Tính từ các đơn đã thanh toán hoặc đã hoàn thành</span>
              </div>
            </div>
            <div className="admin-revenue-grid">
              {revenueItems.map((item) => (
                <article key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                  <small>{item.note}</small>
                </article>
              ))}
            </div>
          </section>

          {false && (
          <div className="admin-dashboard-grid">
            <section className="admin-panel admin-chart-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Tăng trưởng hệ thống</h2>
                  <span>Tổng quan đơn hàng và người dùng theo tháng</span>
                </div>
              </div>
              <div className="admin-line-chart" aria-label="Biểu đồ tăng trưởng">
                {dashboardChartPoints.map((point, index) => (
                  <i
                    key={index}
                    style={{
                      left: `${(index / (dashboardChartPoints.length - 1)) * 100}%`,
                      bottom: `${point}%`
                    }}
                  />
                ))}
                <div className="admin-chart-axis">
                  {["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10", "T11", "T12"].map((month) => (
                    <span key={month}>{month}</span>
                  ))}
                </div>
              </div>
            </section>

            <section className="admin-panel admin-donut-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Điểm đến phổ biến</h2>
                  <span>Phân bổ lượt đặt theo địa điểm</span>
                </div>
              </div>
              <div className="admin-donut-wrap">
                <div className="admin-donut-chart" aria-hidden="true"></div>
                <div className="admin-donut-list">
                  {dashboardDestinations.map((item) => (
                    <p key={item.label}>
                      <span style={{ background: item.color }}></span>
                      {item.label}
                      <strong>{item.value}%</strong>
                    </p>
                  ))}
                </div>
              </div>
            </section>
          </div>
          )}

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <h2>Đơn hàng mới nhất</h2>
              <span>5 đơn gần đây</span>
            </div>
            {renderOrdersTable(dashboard?.recentOrders || [], false)}
          </section>
        </>
      )}
    </section>
  );

  const renderField = (key, field) => {
    const value = resourceState[key].form[field.name];
    const className = field.wide ? "admin-field-wide" : "";

    if (field.name === "image") {
      return (
        <label className="admin-image-field" key={field.name}>
          <span>{field.label}</span>
          <input
            name={field.name}
            value={value}
            onChange={(event) => handleFormChange(key, event)}
            placeholder={`/uploads/${resourceConfigs[key].resource}/ten-anh.jpg`}
          />
          <input
            type="file"
            accept="image/*"
            onChange={(event) => uploadResourceImage(key, event)}
            disabled={resourceState[key].uploading}
          />
          {resourceState[key].uploading && <small>Dang upload anh...</small>}
          {value && (
            <img
              className="admin-image-preview"
              src={value}
              alt="Anh tour xem truoc"
              onError={(event) => { event.currentTarget.src = resourceConfigs[key].imageFallback; }}
            />
          )}
        </label>
      );
    }

    if (field.type === "checkbox") {
      return (
        <label className={`admin-check-field ${className}`} key={field.name}>
          <input
            name={field.name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => handleFormChange(key, event)}
          />
          <span>{field.label}</span>
        </label>
      );
    }

    if (field.type === "textarea") {
      return (
        <label className={className} key={field.name}>
          <span>{field.label}</span>
          <textarea
            name={field.name}
            rows="3"
            value={value}
            onChange={(event) => handleFormChange(key, event)}
            required={field.required}
          />
        </label>
      );
    }

    return (
      <label className={className} key={field.name}>
        <span>{field.label}{field.required ? " *" : ""}</span>
        <input
          name={field.name}
          type={field.type || "text"}
          min={field.type === "number" ? "0" : undefined}
          step={field.type === "number" ? field.step || "1" : undefined}
          value={value}
          onChange={(event) => handleFormChange(key, event)}
          required={field.required}
        />
      </label>
    );
  };

  const renderResourceFormSections = (key, config) => {
    const sections = resourceFormSections[key] || [];
    const fieldsByName = config.fields.reduce((fields, field) => {
      fields[field.name] = field;
      return fields;
    }, {});

    return (
      <div className="admin-tour-section-grid">
        {sections.map((section) => (
          <section
            className={`admin-tour-form-section ${section.variant ? `admin-tour-form-section-${section.variant}` : ""}`}
            key={section.title}
          >
            <div className="admin-tour-section-heading">
              <h3>{section.title}</h3>
              <p>{section.description}</p>
            </div>

            <div className="admin-tour-section-fields">
              {section.fields
                .map((fieldName) => fieldsByName[fieldName])
                .filter(Boolean)
                .filter((field) => section.variant !== "pricing" || field.type !== "checkbox")
                .map((field) => renderField(key, field))}

              {section.variant === "pricing" && (
                <div className="admin-tour-check-inline">
                  {section.fields
                    .map((fieldName) => fieldsByName[fieldName])
                    .filter((field) => field?.type === "checkbox")
                    .map((field) => renderField(key, field))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    );
  };

  const renderResourceManager = (key) => {
    const config = resourceConfigs[key];
    const state = resourceState[key];

    return (
      <section className="admin-tour-manager">
        <form className="admin-tour-form admin-panel" onSubmit={(event) => submitResource(key, event)}>
          <div className="admin-panel-heading">
            <h2>{state.editingId ? `Sửa ${config.label}` : `Thêm ${config.label}`}</h2>
            {state.editingId && <button type="button" onClick={() => resetResourceForm(key)}>Hủy sửa</button>}
          </div>

          {resourceFormSections[key] ? (
            renderResourceFormSections(key, config)
          ) : (
            <div className="admin-tour-form-grid admin-resource-form-grid">
              {config.fields.map((field) => renderField(key, field))}
            </div>
          )}

          {state.message && <p className={`admin-tour-message ${state.messageType}`}>{state.message}</p>}

          <button type="submit" className="admin-tour-submit" disabled={state.saving}>
            {state.saving ? "Đang lưu..." : state.editingId ? "Cập nhật" : "Thêm mới"}
          </button>
        </form>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <h2>Danh sách {config.label}</h2>
            <span>{state.items.length} mục</span>
          </div>

          {state.loading ? (
            <p className="admin-notice">Đang tải dữ liệu...</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table admin-tour-table">
                <thead>
                  <tr>
                    <th>Thông tin</th>
                    {config.columns.slice(1).map((column) => (
                      <th key={column.label}>{column.label}</th>
                    ))}
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {state.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-tour-cell">
                          <img src={item.image || config.imageFallback} alt={item[config.titleField] || config.label} />
                          <div>
                            <strong>{item[config.titleField]}</strong>
                            <span>{item[config.subtitleField] || "Chưa cập nhật"}</span>
                          </div>
                        </div>
                      </td>
                      {config.columns.slice(1).map((column) => (
                        <td key={column.label}>{column.render(item)}</td>
                      ))}
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" onClick={() => editResource(key, item)}>Sửa</button>
                          <button type="button" className="danger" onClick={() => removeResource(key, item)}>Xóa</button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {state.items.length === 0 && (
                    <tr>
                      <td colSpan={config.columns.length + 1}>Chưa có dữ liệu.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    );
  };

  const renderOrdersTable = (list, allowEdit = true) => (
    <div className="admin-table-wrap admin-orders-table-wrap">
      <table className="admin-table admin-orders-table">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Khách hàng</th>
            <th>Liên hệ</th>
            <th>Tổng tiền</th>
            <th>Thanh toán</th>
            <th>Trạng thái</th>
            {allowEdit && <th>Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {list.map((order) => (
            <tr key={order.id}>
              <td>
                <strong>#{order.id}</strong>
                {order.booking_code && <small className="admin-code-chip">{order.booking_code}</small>}
              </td>
              <td className="admin-order-customer">{order.customer_name || order.user_full_name || "Chưa cập nhật"}</td>
              <td className="admin-order-contact">
                <span>{order.customer_phone || "Chưa cập nhật"}</span>
                <small>{order.customer_email || order.user_email || ""}</small>
              </td>
              <td>{formatCurrency(order.total_amount)}</td>
              <td>
                <span className={`admin-payment-badge ${order.payment_method || "cash"}`}>
                  {paymentMethodLabels[order.payment_method] || "Tiền mặt"}
                </span>
              </td>
              <td>
                {allowEdit ? (
                  <select
                    className="admin-status-select"
                    value={order.status}
                    onChange={(event) => changeOrderStatus(order, event.target.value)}
                  >
                    {statusOptions.map((status) => (
                      <option value={status} key={status}>{statusLabels[status]}</option>
                    ))}
                  </select>
                ) : (
                  <span className={`admin-status ${order.status}`}>{statusLabels[order.status] || order.status}</span>
                )}
              </td>
              {allowEdit && (
                <td>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => loadOrderDetail(order.id)}>Chi tiết</button>
                  </div>
                </td>
              )}
            </tr>
          ))}

          {list.length === 0 && (
            <tr>
              <td colSpan={allowEdit ? "7" : "6"}>Chưa có đơn hàng.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderOrders = () => (
    <section className="admin-order-layout">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <h2>Danh sách đơn hàng</h2>
          <span>{orders.length} đơn</span>
        </div>

        {orderMessage && <p className="admin-tour-message">{orderMessage}</p>}
        {isOrderLoading ? <p className="admin-notice">Đang tải đơn hàng...</p> : renderOrdersTable(orders)}
      </section>

      <aside className="admin-panel admin-order-detail-panel">
        <div className="admin-panel-heading">
          <h2>Chi tiết đơn</h2>
          <span>{selectedOrder ? `#${selectedOrder.id}` : "Chưa chọn"}</span>
        </div>

        {!selectedOrder ? (
          <p className="admin-placeholder-text">Chọn một đơn hàng để xem thông tin khách hàng và từng dịch vụ.</p>
        ) : (
          <>
            <div className="admin-detail-grid">
              <p><span>Khách hàng</span>{selectedOrder.customer_name || "Chưa cập nhật"}</p>
              <p><span>Số điện thoại</span>{selectedOrder.customer_phone || "Chưa cập nhật"}</p>
              <p><span>Email</span>{selectedOrder.customer_email || "Chưa cập nhật"}</p>
              <p><span>Ngày đặt</span>{formatDate(selectedOrder.created_at)}</p>
              <p><span>Phương thức</span>{paymentMethodLabels[selectedOrder.payment_method] || "Tiền mặt"}</p>
              <p><span>Mã đặt chỗ</span>{selectedOrder.booking_code || "Chưa cấp mã"}</p>
              <p><span>Ngày cấp mã</span>{selectedOrder.confirmed_at ? formatDate(selectedOrder.confirmed_at) : "Chưa cấp mã"}</p>
              <p><span>Ghi chú</span>{selectedOrder.note || "Không có"}</p>
              <p><span>Tổng tiền</span>{formatCurrency(selectedOrder.total_amount)}</p>
            </div>

            <div className="admin-order-items">
              {(selectedOrder.items || []).map((item) => (
                <article key={item.id}>
                  <span>{item.item_type}</span>
                  <strong>{item.title}</strong>
                  {item.service_code && <em className="admin-service-code">Mã dịch vụ: {item.service_code}</em>}
                  <small>x{item.quantity} - {formatCurrency(Number(item.price) * Number(item.quantity))}</small>
                </article>
              ))}
            </div>
          </>
        )}
      </aside>
    </section>
  );

  const renderChats = () => (
    <section className="admin-chat-layout">
      <aside className="admin-panel admin-chat-list-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Chat khách hàng</h2>
            <span>{chatConversations.length} hội thoại</span>
          </div>
          <button type="button" onClick={() => loadChatConversations()}>
            Làm mới
          </button>
        </div>

        {chatMessage && <p className="admin-notice error">{chatMessage}</p>}

        {isChatLoading ? (
          <p className="admin-notice">Đang tải danh sách chat...</p>
        ) : (
          <div className="admin-chat-list">
            {chatConversations.map((conversation) => (
              <button
                type="button"
                className={selectedChat?.id === conversation.id ? "active" : ""}
                key={conversation.id}
                onClick={() => loadChatMessages(conversation.id)}
              >
                <span>
                  <strong>{conversation.full_name || conversation.email}</strong>
                  <small>{conversation.email}</small>
                </span>
                <em>{conversation.unread_count > 0 ? conversation.unread_count : ""}</em>
                <p>{conversation.last_message || "Chưa có tin nhắn"}</p>
              </button>
            ))}

            {chatConversations.length === 0 && (
              <p className="admin-placeholder-text">Chưa có khách hàng nào nhắn tin.</p>
            )}
          </div>
        )}
      </aside>

      <section className="admin-panel admin-chat-room-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>{selectedChat ? selectedChat.full_name || selectedChat.email : "Nội dung chat"}</h2>
            <span>{selectedChat ? selectedChat.email : "Chọn một hội thoại để trả lời"}</span>
          </div>
        </div>

        {!selectedChat ? (
          <p className="admin-placeholder-text">Chọn khách hàng ở bên trái để xem lịch sử và phản hồi.</p>
        ) : (
          <>
            <div className="admin-chat-messages">
              {chatMessages.map((item) => (
                <article
                  className={item.sender_role === "admin" ? "admin-chat-bubble admin" : "admin-chat-bubble user"}
                  key={item.id}
                >
                  <p>{renderLinkedText(item.message)}</p>
                  <small>{item.sender_role === "admin" ? "Admin" : selectedChat.full_name || selectedChat.email} · {formatDate(item.created_at)}</small>
                </article>
              ))}

              {chatMessages.length === 0 && (
                <p className="admin-placeholder-text">Hội thoại này chưa có tin nhắn.</p>
              )}
            </div>

            <form className="admin-chat-form" onSubmit={submitAdminChatMessage}>
              <input
                value={chatDraft}
                onChange={(event) => setChatDraft(event.target.value)}
                placeholder="Nhập phản hồi cho khách hàng..."
              />
              <button type="submit" disabled={isChatSending || !chatDraft.trim()}>
                {isChatSending ? "Đang gửi..." : "Gửi"}
              </button>
            </form>
          </>
        )}
      </section>
    </section>
  );

  const renderFeedbacks = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <h2>Danh sách góp ý khách hàng</h2>
        <span>{feedbacks.length} góp ý</span>
      </div>

      {feedbackMessage && <p className="admin-notice error">{feedbackMessage}</p>}
      {isFeedbackLoading ? (
        <p className="admin-notice">Đang tải danh sách góp ý...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table admin-feedback-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Liên hệ</th>
                <th>Loại</th>
                <th>Đánh giá</th>
                <th>Trạng thái</th>
                <th>Nội dung</th>
                <th>Ngày gửi</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.map((feedback) => (
                <tr key={feedback.id}>
                  <td>{feedback.full_name}</td>
                  <td>{feedback.email_or_phone}</td>
                  <td>{feedback.feedback_type || "Góp ý"}</td>
                  <td>{feedback.rating}/5</td>
                  <td>
                    <span className={`admin-feedback-status ${feedback.status || "pending"}`}>
                      {feedbackStatusLabels[feedback.status || "pending"]}
                    </span>
                  </td>
                  <td className="admin-feedback-content">{feedback.content}</td>
                  <td>{formatDate(feedback.created_at)}</td>
                  <td>
                    <div className="admin-row-actions admin-feedback-actions">
                      {feedback.status !== "approved" && (
                        <button type="button" onClick={() => changeFeedbackStatus(feedback, "approved")}>
                          Duyệt
                        </button>
                      )}
                      {feedback.status !== "rejected" && (
                        <button type="button" className="danger" onClick={() => changeFeedbackStatus(feedback, "rejected")}>
                          Từ chối
                        </button>
                      )}
                      {feedback.status !== "pending" && (
                        <button type="button" onClick={() => changeFeedbackStatus(feedback, "pending")}>
                          Chờ duyệt
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {feedbacks.length === 0 && (
                <tr>
                  <td colSpan="8">Chưa có góp ý nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const renderUsers = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <h2>Danh sách người dùng</h2>
        <span>{users.length} tài khoản</span>
      </div>

      {userMessage && <p className="admin-notice error">{userMessage}</p>}
      {isUserLoading ? (
        <p className="admin-notice">Đang tải người dùng...</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Vai trò</th>
                <th>Đăng nhập gần nhất</th>
                <th>Ngày tạo</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>{item.full_name}</td>
                  <td>{item.email}</td>
                  <td>{item.phone || "Chưa cập nhật"}</td>
                  <td><span className={`admin-status ${item.role}`}>{item.role}</span></td>
                  <td>{formatDate(item.last_login_at)}</td>
                  <td>{formatDate(item.created_at)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        onClick={() => openPasswordModal(item)}
                        disabled={item.role === "admin"}
                      >
                        Đặt lại mật khẩu
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => removeUser(item)}
                        disabled={item.role === "admin"}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="7">Chưa có người dùng.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {passwordTargetUser && (
        <div className="admin-modal-backdrop" role="presentation">
          <form className="admin-password-modal" onSubmit={submitUserPassword}>
            <div className="admin-password-modal-head">
              <div>
                <span>Đặt lại mật khẩu</span>
                <h3>{passwordTargetUser.email}</h3>
              </div>
              <button type="button" onClick={closePasswordModal} aria-label="Đóng">×</button>
            </div>

            <label>
              <span>Mật khẩu mới</span>
              <input
                type="password"
                value={passwordForm.password}
                onChange={(event) => setPasswordForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Tối thiểu 6 ký tự"
                autoFocus
              />
            </label>

            <label>
              <span>Nhập lại mật khẩu</span>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                placeholder="Nhập lại mật khẩu mới"
              />
            </label>

            <div className="admin-password-modal-actions">
              <button type="button" onClick={closePasswordModal}>Hủy</button>
              <button type="submit" disabled={isPasswordSaving}>
                {isPasswordSaving ? "Đang lưu..." : "Lưu mật khẩu"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <a href="#" className="admin-logo" aria-label="VietExplore Admin">
          <img src={cloverLogo} alt="" aria-hidden="true" />
          <span>
            <strong>VietExplore</strong>
            <small>Admin panel</small>
            
          </span>
        </a>

        <nav className="admin-menu" aria-label="Admin menu">
          {adminMenuView.map((item) => (
            <button
              type="button"
              className={activeMenu === item.key ? "active" : ""}
              onClick={() => setActiveMenu(item.key)}
              key={item.key}
            >
              <span className="admin-menu-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button type="button" className="admin-sidebar-logout" onClick={onLogout}>
            <span className="admin-menu-icon">↪</span>
            Đăng xuất
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-header">
          <div>
            <span>Xin chào, {user?.full_name || user?.email}</span>
            <h1>{activeMenu === "dashboard" ? "Tổng quan hệ thống" : getActiveLabel(activeMenu)}</h1>
            <span>{adminNowText} ICT</span>
          </div>

          <div className="admin-header-actions">
            <label className="admin-search">
              <span>⌕</span>
              <input placeholder="Tìm kiếm nhanh..." />
            </label>
            <div className="admin-user-chip">
              <strong><img src={cloverLogo} alt="" aria-hidden="true" /></strong>
              <span>
                <b>Admin</b>
                <small>Quản trị viên</small>
              </span>
            </div>
          </div>
        </header>

        {activeMenu === "dashboard" && renderDashboard()}
        {resourceConfigs[activeMenu] && renderResourceManager(activeMenu)}
        {activeMenu === "orders" && renderOrders()}
        {activeMenu === "chats" && renderChats()}
        {activeMenu === "feedbacks" && renderFeedbacks()}
        {activeMenu === "users" && renderUsers()}
      </section>
    </main>
  );
}

export default AdminPage;
