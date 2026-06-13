import { useEffect, useMemo, useState } from "react";
import { addCartItem } from "../../services/cartService.js";
import { getProductDetail, getProducts } from "../../services/productService.js";

const initialFilters = {
  keyword: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  sort: ""
};

const productImageSources = [
  "/images/products/1.png",
  "/images/products/2.png",
  "/images/products/3.png",
  "/images/products/4.png"
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(Number(value || 0));

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const parsePriceFilter = (value) => {
  const normalizedValue = String(value ?? "").replace(/[^\d.]/g, "");
  if (!normalizedValue) return null;

  const price = Number(normalizedValue);
  return Number.isFinite(price) ? price : null;
};

const getProductImage = (product, index = 0) => {
  const storedImage = product?.image || product?.imageUrl;
  if (typeof storedImage === "string" && storedImage.trim()) {
    return storedImage.trim();
  }

  const numericId = Number(product?.id);
  const imageIndex = Number.isFinite(numericId) && numericId > 0
    ? (numericId - 1) % productImageSources.length
    : index % productImageSources.length;

  return productImageSources[imageIndex];
};

const filterProducts = (products, filters) => {
  const keyword = normalizeText(filters.keyword);
  const minPrice = parsePriceFilter(filters.minPrice);
  const maxPrice = parsePriceFilter(filters.maxPrice);
  const lowerPrice = minPrice !== null && maxPrice !== null ? Math.min(minPrice, maxPrice) : minPrice;
  const upperPrice = minPrice !== null && maxPrice !== null ? Math.max(minPrice, maxPrice) : maxPrice;

  return products.filter((product) => {
    const productPrice = Number(product.price);
    const keywordMatched =
      !keyword ||
      normalizeText(`${product.name} ${product.category} ${product.description}`).includes(keyword);
    const categoryMatched = !filters.category || product.category === filters.category;
    const minMatched = lowerPrice === null || (Number.isFinite(productPrice) && productPrice >= lowerPrice);
    const maxMatched = upperPrice === null || (Number.isFinite(productPrice) && productPrice <= upperPrice);

    return keywordMatched && categoryMatched && minMatched && maxMatched;
  });
};

function ProductExplorer({ user, token, onRequestAuth, onCartChanged, initialFilters: requestedFilters }) {
  const [filters, setFilters] = useState({ ...initialFilters, ...(requestedFilters || {}) });
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (requestedFilters) {
      setFilters({ ...initialFilters, ...requestedFilters });
    }
  }, [requestedFilters]);

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      setMessage("");

      try {
        const data = await getProducts();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        setMessageType("error");
        setMessage(error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProducts();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const categories = useMemo(() => {
    const categorySet = new Set(products.map((product) => product.category).filter(Boolean));
    return Array.from(categorySet);
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filteredProducts = filterProducts(products, filters);

    if (filters.sort === "price_asc") {
      return [...filteredProducts].sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (filters.sort === "price_desc") {
      return [...filteredProducts].sort((a, b) => Number(b.price) - Number(a.price));
    }

    if (filters.sort === "stock_desc") {
      return [...filteredProducts].sort((a, b) => Number(b.stock) - Number(a.stock));
    }

    return filteredProducts;
  }, [filters, products]);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  const openDetail = async (product, image) => {
    setSelectedProduct({ ...product, displayImage: image });

    try {
      const detail = await getProductDetail(product.id);
      setSelectedProduct({ ...detail, displayImage: getProductImage(detail) });
    } catch {
      setSelectedProduct({ ...product, displayImage: image });
    }
  };

  const addProductToCart = async (product, image = getProductImage(product)) => {
    const stock = Number(product.stock || 0);

    if (stock <= 0) {
      setToast({
        type: "error",
        title: "Sản phẩm hết hàng",
        text: product.name
      });
      return;
    }

    if (!user || !token) {
      setToast({
        type: "error",
        title: "Bạn chưa đăng nhập",
        text: "Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng."
      });
      onRequestAuth?.("login");
      return;
    }

    try {
      await addCartItem(token, {
        item_type: "product",
        item_id: product.id,
        title: product.name,
        price: product.price,
        quantity: 1,
        image,
        product_stock: stock
      });

      setMessageType("success");
      setMessage("Đã thêm sản phẩm vào giỏ hàng.");
      setToast({
        type: "success",
        title: "Đã thêm vào giỏ hàng",
        text: product.name
      });
      onCartChanged?.();
    } catch (error) {
      const errorMessage = error.message === "Failed to fetch" ? "Không thể kết nối máy chủ." : error.message;
      setMessageType("error");
      setMessage(errorMessage);
      setToast({
        type: "error",
        title: "Thêm vào giỏ hàng thất bại",
        text: errorMessage
      });
    }
  };

  return (
    <section className="tour-explorer" aria-labelledby="product-explorer-title">
      {toast && (
        <div className={`tour-toast ${toast.type}`} role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.text}</span>
        </div>
      )}

      <div className="section-heading tour-explorer-heading">
        <h2 id="product-explorer-title">Shop du lịch</h2>
        <span>Sản phẩm tiện ích cho chuyến đi của bạn</span>
      </div>

      <form className="tour-filter-panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          <span>Từ khóa</span>
          <input name="keyword" value={filters.keyword} onChange={updateFilter} placeholder="Vali, sim 4G, gối cổ..." />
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

        <label>
          <span>Giá từ</span>
          <input name="minPrice" type="number" min="0" value={filters.minPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Giá đến</span>
          <input name="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={updateFilter} />
        </label>

        <label>
          <span>Sắp xếp</span>
          <select name="sort" value={filters.sort} onChange={updateFilter}>
            <option value="">Mặc định</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
            <option value="stock_desc">Tồn kho nhiều nhất</option>
          </select>
        </label>

        <button type="button" onClick={resetFilters}>Xóa lọc</button>
      </form>

      {message && <p className={`tour-message ${messageType}`}>{message}</p>}
      {isLoading && <p className="tour-message">Đang tải sản phẩm...</p>}

      {!isLoading && (
        <div className="tour-api-grid">
          {visibleProducts.map((product, index) => {
            const productImage = getProductImage(product, index);
            const inStock = Number(product.stock || 0) > 0;

            return (
              <article className="tour-api-card" key={product.id}>
                <img src={productImage} alt={product.name} onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }} />
                <div className="tour-api-content">
                  <div className="tour-api-meta">
                    <span>{product.category || "VietExplore"}</span>
                    <small className={inStock ? "stock-ok" : "stock-empty"}>{inStock ? `Còn ${product.stock}` : "Hết hàng"}</small>
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="tour-api-price">
                    <strong>{formatCurrency(product.price)}</strong>
                  </div>
                  <div className="tour-api-rating">
                    <span>{inStock ? "Còn hàng" : "Hết hàng"}</span>
                    <small>Tồn kho: {product.stock || 0}</small>
                  </div>
                  <div className="tour-api-actions">
                    <button type="button" className="secondary-action" onClick={() => openDetail(product, productImage)}>
                      Xem chi tiết
                    </button>
                    <button type="button" className="primary-action" onClick={() => addProductToCart(product, productImage)} disabled={!inStock}>
                      {inStock ? "Thêm vào giỏ" : "Hết hàng"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {visibleProducts.length === 0 && <p className="tour-empty">Không tìm thấy sản phẩm phù hợp.</p>}
        </div>
      )}

      {selectedProduct && (
        <div className="tour-detail-overlay" role="dialog" aria-modal="true" aria-labelledby="product-detail-title">
          <article className="tour-detail-modal">
            <button type="button" className="tour-detail-close" onClick={() => setSelectedProduct(null)} aria-label="Đóng">
              ×
            </button>
            <img
              src={selectedProduct.displayImage || getProductImage(selectedProduct)}
              alt={selectedProduct.name}
              onError={(event) => { event.currentTarget.src = "/slides/h3.png"; }}
            />
            <div className="tour-detail-content">
              <span>{selectedProduct.category || "Shop du lịch"}</span>
              <h3 id="product-detail-title">{selectedProduct.name}</h3>
              <p><strong>Tồn kho:</strong> {selectedProduct.stock || 0}</p>
              <p>{selectedProduct.description}</p>
              <div className="tour-detail-footer">
                <strong>{formatCurrency(selectedProduct.price)}</strong>
                <button
                  type="button"
                  className="primary-action"
                  onClick={() => addProductToCart(selectedProduct, selectedProduct.displayImage)}
                  disabled={Number(selectedProduct.stock || 0) <= 0}
                >
                  {Number(selectedProduct.stock || 0) > 0 ? "Thêm vào giỏ" : "Hết hàng"}
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

export default ProductExplorer;
