import type { Product } from "../models/product.model";
import type {
  FilterAttributeBrandOption,
  FilterAttributeCategoryOption,
  FilterAttributeColorOption,
  FilterAttributeSizeOption,
  FilterAttributesPriceRange,
} from "../models/response/filter-attributes-response.model";
import type { Coupon } from "../models/coupon.model";
import { FREE_SHIPPING_MIN_ORDER } from "../utils/shipping-fee";

const freeShippingMinOrderLabel = `${FREE_SHIPPING_MIN_ORDER.toLocaleString("vi-VN")}đ`;
const freeShippingMinOrderShortLabel = `${Math.round(FREE_SHIPPING_MIN_ORDER / 1000)}K`;

const now = new Date().toISOString();

const baseCategory = { id: "cat-fashion", name: "Thời trang" };
const baseBrand = { id: "brand-fashion", name: "Urban Muse" };

const buildMockProduct = (
  id: string,
  name: string,
  slug: string,
  priceMin: number,
  priceMax: number,
  imageUrl: string,
  salePercentage = 0,
): Product => ({
  id,
  name,
  slug,
  description: `${name} - thiết kế hiện đại, dễ phối đồ hằng ngày.`,
  images: [
    {
      url: imageUrl,
      publicId: `${id}-img`,
      isMain: true,
      displayOrder: 1,
    },
  ],
  category: baseCategory,
  brand: baseBrand,
  variants: [],
  totalQuantity: 30,
  stockStatus: "in_stock",
  isActive: true,
  rating: 4.5,
  numReviews: 24,
  createdAt: now,
  updatedAt: now,
  priceRange: {
    min: priceMin,
    max: priceMax,
    isSinglePrice: priceMin === priceMax,
  },
  originalPrice: salePercentage
    ? Math.round(priceMax / (1 - salePercentage / 100))
    : undefined,
  averageRating: 4.5,
  reviewCount: 24,
  salePercentage: salePercentage || undefined,
  hasDiscount: salePercentage > 0,
  mainImage: imageUrl,
});

export const fashionMockProducts = {
  allProducts: [
    buildMockProduct(
      "mock-p1",
      "Áo Thun Nam Essential Form Regular",
      "ao-thun-nam-essential-regular",
      289000,
      329000,
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    ),
    buildMockProduct(
      "mock-p2",
      "Áo Polo Nam Urban Form Slim",
      "ao-polo-nam-urban-form-slim",
      349000,
      389000,
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1",
    ),
    buildMockProduct(
      "mock-p3",
      "Áo Sơmi Nam Workday Form Relaxed",
      "ao-somi-nam-workday-relaxed",
      399000,
      459000,
      "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f",
    ),
    buildMockProduct(
      "mock-p4",
      "Áo Khoác Nam Trucker Denim Form Regular",
      "ao-khoac-nam-trucker-denim-regular",
      559000,
      699000,
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
      20,
    ),
    buildMockProduct(
      "mock-p5",
      "Quần Jeans Nam Form Straight Vintage",
      "quan-jeans-nam-straight-vintage",
      549000,
      649000,
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a",
    ),
    buildMockProduct(
      "mock-p6",
      "Quần Short Nam Minimal Form Regular",
      "quan-short-nam-minimal-regular",
      329000,
      399000,
      "https://images.unsplash.com/photo-1591195853828-11db59a44f6b",
    ),
    buildMockProduct(
      "mock-p7",
      "Quần Kaki Nam Form Slim",
      "quan-kaki-nam-form-slim",
      429000,
      479000,
      "https://images.unsplash.com/photo-1472417583565-62e7bdeda490",
    ),
    buildMockProduct(
      "mock-p8",
      "Quần Tây Nam City Form Straight",
      "quan-tay-nam-city-straight",
      449000,
      499000,
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf",
    ),
    buildMockProduct(
      "mock-p9",
      "Balo Canvas Urban Daily",
      "balo-canvas-urban-daily",
      459000,
      559000,
      "https://images.unsplash.com/photo-1491637639811-60e2756cc1c7",
    ),
    buildMockProduct(
      "mock-p10",
      "Túi Đeo Chéo Mini Unisex",
      "tui-deo-cheo-mini-unisex",
      299000,
      369000,
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa",
    ),
    buildMockProduct(
      "mock-p11",
      "Mắt Kính Retro Khung Vuông",
      "mat-kinh-retro-khung-vuong",
      259000,
      329000,
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083",
    ),
    buildMockProduct(
      "mock-p12",
      "Thắt Lưng Da Classic",
      "that-lung-da-classic",
      239000,
      289000,
      "https://images.unsplash.com/photo-1585232350677-4d7b8a981f94",
    ),
    buildMockProduct(
      "mock-p13",
      "Giày Sneaker Nam Urban Runner",
      "giay-sneaker-nam-urban-runner",
      699000,
      899000,
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    ),
    buildMockProduct(
      "mock-p14",
      "Nón Lưỡi Trai Minimal Logo",
      "non-luoi-trai-minimal-logo",
      199000,
      259000,
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80",
    ),
  ],
  featuredProducts: [
    buildMockProduct(
      "mock-f1",
      "Áo Khoác Jeans Nam Duskpath Form Loose",
      "ao-khoac-jeans-nam-duskpath-loose",
      559000,
      699000,
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
      20,
    ),
    buildMockProduct(
      "mock-f2",
      "Quần Smart Jeans Nam Siêu Co Giãn Form Smart Fit",
      "quan-smart-jeans-nam-sieu-co-gian-smart-fit",
      479000,
      599000,
      "https://images.unsplash.com/photo-1542272604-787c3835535d",
      20,
    ),
    buildMockProduct(
      "mock-f3",
      "Áo Polo Nam ProCOOL Seam Sealing",
      "ao-polo-nam-procool-seam-sealing",
      311000,
      389000,
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
      20,
    ),
    buildMockProduct(
      "mock-f4",
      "Áo Thun Nam ProCOOL New Gen Form Slim",
      "ao-thun-nam-procool-new-gen-slim",
      263000,
      329000,
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b",
      20,
    ),
  ],
  bestSellers: [
    buildMockProduct(
      "mock-b1",
      "Quần Jeans Nam Vintage Brown Form Straight",
      "quan-jeans-nam-vintage-brown-straight",
      549000,
      549000,
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a",
    ),
    buildMockProduct(
      "mock-b2",
      "Quần Jeans Nam Elevyn Form Straight",
      "quan-jeans-nam-elevyn-straight",
      599000,
      599000,
      "https://images.unsplash.com/photo-1475178626620-a4d074967452",
    ),
    buildMockProduct(
      "mock-b3",
      "Quần Jeans Nam Scar Form Straight",
      "quan-jeans-nam-scar-straight",
      579000,
      649000,
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246",
    ),
    buildMockProduct(
      "mock-b4",
      "Quần Smart Jeans Nam Deep Rinse Form Smart Fit",
      "quan-smart-jeans-nam-deep-rinse-smart-fit",
      479000,
      599000,
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80",
      20,
    ),
    buildMockProduct(
      "mock-b5",
      "Quần Smart Jeans Nam Đen Trơn Form Smart Fit",
      "quan-smart-jeans-nam-den-tron-smart-fit",
      479000,
      599000,
      "https://images.unsplash.com/photo-1545291730-faff8ca1d4b0",
      20,
    ),
  ],
  newArrivals: [
    buildMockProduct(
      "mock-n1",
      "Áo Thun Nam Insignia Form Oversize",
      "ao-thun-nam-insignia-oversize",
      329000,
      329000,
      "https://images.unsplash.com/photo-1622470953794-aa9c70b0fb9d",
    ),
    buildMockProduct(
      "mock-n2",
      "Áo Sơ Mi Nam Urban Stripe Form Relaxed",
      "ao-somi-nam-urban-stripe-relaxed",
      399000,
      399000,
      "https://images.unsplash.com/photo-1602810319428-019690571b5b",
    ),
    buildMockProduct(
      "mock-n3",
      "Áo Polo Nam Gentle Form Boxy",
      "ao-polo-nam-gentle-boxy",
      429000,
      429000,
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    ),
    buildMockProduct(
      "mock-n4",
      "Quần Tây Nam Zenith Form Slimfit",
      "quan-tay-nam-zenith-slimfit",
      429000,
      429000,
      "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7",
    ),
    buildMockProduct(
      "mock-n5",
      "Set Đồ Nam Ngắn Orgnls Form Regular",
      "set-do-nam-ngan-orgnls-regular",
      299000,
      648000,
      "https://images.unsplash.com/photo-1617137968427-85924c800a22",
    ),
  ],
};

export const getAllFashionMockProducts = (): Product[] => {
  const merged = [
    ...fashionMockProducts.allProducts,
    ...fashionMockProducts.featuredProducts,
    ...fashionMockProducts.bestSellers,
    ...fashionMockProducts.newArrivals,
  ];
  return merged.filter(
    (item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx,
  );
};

const mockNow = new Date().toISOString();
export const fashionMockCoupons: Coupon[] = [
  {
    id: "coupon-mock-1",
    code: "FASHION20",
    description: "Giảm 20% cho đơn thời trang từ 999.000đ",
    type: "percent",
    value: 20,
    maxDiscount: 250000,
    minOrderValue: 999000,
    startDate: mockNow,
    endDate: "2026-12-31T23:59:59.000Z",
    currentUses: 0,
    status: "active",
    isPublic: true,
    createdAt: mockNow,
    updatedAt: mockNow,
  },
  {
    id: "coupon-mock-2",
    code: "ACCESSORY50K",
    description: "Giảm trực tiếp 50.000đ cho phụ kiện",
    type: "fixed",
    value: 50000,
    minOrderValue: 399000,
    startDate: mockNow,
    endDate: "2026-12-31T23:59:59.000Z",
    currentUses: 0,
    status: "active",
    isPublic: true,
    createdAt: mockNow,
    updatedAt: mockNow,
  },
];

export const fashionMockFilters: {
  categories: FilterAttributeCategoryOption[];
  brands: FilterAttributeBrandOption[];
  colors: FilterAttributeColorOption[];
  sizes: FilterAttributeSizeOption[];
  priceRange: FilterAttributesPriceRange;
} = {
  categories: [
    { id: "cat-fashion", name: "Thời trang nam", slug: "thoi-trang-nam" },
    { id: "cat-accessory", name: "Phụ kiện", slug: "phu-kien" },
  ],
  brands: [
    { id: "brand-fashion", name: "Urban Muse", slug: "urban-muse" },
    { id: "brand-mono", name: "Mono Atelier", slug: "mono-atelier" },
  ],
  colors: [
    { id: "color-black", name: "Đen", type: "solid", code: "#111111" },
    { id: "color-white", name: "Trắng", type: "solid", code: "#F5F5F5" },
    {
      id: "color-beige-brown",
      name: "Be/Nâu",
      type: "half",
      colors: ["#E8D9C5", "#8A5A44"],
    },
  ],
  sizes: [
    { id: "size-s", value: "S", description: "Phù hợp 45-52kg" },
    { id: "size-m", value: "M", description: "Phù hợp 52-60kg" },
    { id: "size-l", value: "L", description: "Phù hợp 60-68kg" },
    { id: "size-xl", value: "XL", description: "Phù hợp 68-75kg" },
  ],
  priceRange: { min: 150000, max: 2000000 },
};

export const fashionMockBanners = [
  {
    id: "banner-1",
    imageUrl:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
    alt: "Bộ sưu tập thời trang nam",
  },
  {
    id: "banner-2",
    imageUrl:
      "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80",
    alt: "BST streetwear hiện đại",
  },
  {
    id: "banner-3",
    imageUrl:
      "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=1600&q=80",
    alt: "Phụ kiện và trang sức thời thượng",
  },
];

export const fashionHomeMockData = {
  brandName: "FashionStore",
  navbar: {
    newestLabel: "HÀNG MỚI",
    trendingLabel: "HÀNG BÁN CHẠY",
    menLabel: "THỜI TRANG NAM",
    womenLabel: "PHỤ KIỆN NAM",
    searchPlaceholder: "Tìm kiếm áo nam, quần nam, phụ kiện nam...",
    megaMenu: {
      triggerItems: [{ key: "products", label: "SẢN PHẨM" }],
      panels: {
        products: {
          columns: [
            {
              title: "TẤT CẢ SẢN PHẨM",
              links: [
                { label: "Sản Phẩm Mới", to: "/products?sort=newest" },
                { label: "Bán Chạy Nhất", to: "/products?sort=best_selling" },
                { label: "SET đồ", to: "/sets" },
                // { label: "OUTLET - Sale Up To 50%", to: "/products" },
              ],
            },
            {
              title: "ÁO NAM",
              links: [
                { label: "Áo Thun", to: "/products?categorySlug=ao-thun" },
                { label: "Áo Polo", to: "/products?categorySlug=ao-polo" },
                { label: "Áo Sơmi", to: "/products?categorySlug=ao-somi" },
                { label: "Áo Khoác", to: "/products?categorySlug=ao-khoac" },
              ],
            },
            {
              title: "QUẦN NAM",
              links: [
                {
                  label: "Quần Jeans",
                  to: "/products?categorySlug=quan-jeans",
                },
                {
                  label: "Quần Short",
                  to: "/products?categorySlug=quan-short",
                },
                {
                  label: "Quần Kaki & Chino",
                  to: "/products?categorySlug=quan-kaki",
                },
                { label: "Quần Tây", to: "/products?categorySlug=quan-tay" },
              ],
            },
            {
              title: "GIÀY & PHỤ KIỆN",
              links: [
                { label: "Giày & Dép", to: "/products?categorySlug=giay-dep" },
                {
                  label: "Balo, Túi & Ví",
                  to: "/products?categorySlug=tui-vi",
                },
                { label: "Nón", to: "/products?categorySlug=non" },
                { label: "Thắt Lưng", to: "/products?categorySlug=that-lung" },
              ],
            },
          ],
        },
      },
    },
  },
  bannerImages: fashionMockBanners,
  coupons: {
    title: "Ưu đãi thời trang nổi bật",
    description:
      "Áp dụng mã ưu đãi cho bộ sưu tập quần áo nam và phụ kiện mới nhất của cửa hàng",
    typePercent: "Giảm %",
    typeFixed: "Giảm tiền",
    maxDiscountPrefix: "Tối đa",
    minOrderPrefix: "Đơn tối thiểu",
    expiryPrefix: "HSD:",
    viewAllButton: "Xem tất cả mã giảm giá",
  },
  sections: {
    allProducts: "Khám phá thời trang nam",
    featured: "Lựa chọn nổi bật",
    bestSellers: "Mặt hàng bán chạy",
    newArrivals: "Bộ sưu tập mới",
    viewAll: "Xem tất cả",
    emptyAllProducts: "Không có sản phẩm nào",
    emptyFeatured: "Không có sản phẩm nổi bật nào",
    emptyNewArrivals: "Không có sản phẩm mới nào",
  },
  states: {
    loading: "Đang tải...",
    fetchErrorTitle: "Không thể tải dữ liệu",
    fetchErrorDescription:
      "Có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại sau.",
    retry: "Thử lại",
    productFetchErrorToast: "Không thể tải dữ liệu sản phẩm",
    couponCopyErrorToast: "Không thể sao chép mã giảm giá",
  },
  toasts: {
    couponCopiedPrefix: "Đã sao chép mã:",
  },
  footer: {
    sections: {
      productCategories: "Danh mục sản phẩm",
      customerService: "Dịch vụ khách hàng",
      newsletter: "Đăng ký nhận tin",
      paymentMethods: "Chấp nhận thanh toán",
    },
    about:
      "Cửa hàng thời trang nam hiện đại với đa dạng quần áo và phụ kiện, phù hợp cho nhiều phong cách mỗi ngày.",
    categories: {
      men: "Thời trang nam",
      women: "Đồ nam mới",
      accessories: "Phụ kiện",
      jewelry: "Phụ kiện da",
    },
    links: {
      contact: "Liên hệ",
      returns: "Chính sách đổi hàng",
      shipping: "Chính sách giao hàng",
      refund: "Chính sách hoàn tiền",
      payment: "Chính sách thanh toán",
      faq: "Câu hỏi thường gặp",
      privacy: "Chính sách bảo mật",
      terms: "Điều khoản sử dụng",
      sitemap: "Sơ đồ trang",
    },
    newsletterDescription:
      "Đăng ký để nhận thông tin về bộ sưu tập mới và khuyến mãi đặc biệt",
    newsletterPlaceholder: "Email của bạn",
    newsletterButton: "Đăng ký",
    sizeGuide: "Hướng dẫn chọn size quần áo",
    copyrightSuffix: "Tất cả các quyền được bảo lưu.",
  },
  icondenimStyle: {
    promoBar: [
      "DIEN MAT DON HE - Uu dai 20%",
      "Voucher online giam den 150K",
      `Freeship don tu ${freeShippingMinOrderShortLabel}`,
    ],
    quickMenu: [
      "Tat ca san pham",
      "Hang moi",
      "Ban chay nhat",
      "Outlet -50%",
      "Collection",
      "Phu kien",
    ],
    policies: [
      {
        title: "Miễn phí vận chuyển",
        description: `Cho đơn hàng từ ${freeShippingMinOrderLabel}`,
      },
      {
        title: "Đổi hàng trong 07 ngày",
        description: "Khi sản phẩm còn nguyên tem mác",
      },
      {
        title: "COD hoặc VNPay",
        description: "Thanh toán khi nhận hàng hoặc online",
      },
      {
        title: "Hotline hỗ trợ",
        description: "08:30 - 21:30 mỗi ngày",
      },
    ],
    collections: [
      {
        title: "ICON105 Collection",
        subtitle: "Phong cách tối giản, nhẹ và thoáng",
        imageUrl:
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      },
      {
        title: "Retro Sports",
        subtitle: "Năng động, trẻ trung, dễ phối",
        imageUrl:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
      },
      {
        title: "Summer Essentials",
        subtitle: "Đồ hè tối ưu cho mỗi ngày",
        imageUrl:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    blogPosts: [
      {
        title: "9 outfit với quần jeans dễ ứng dụng mỗi ngày",
        date: "01/03/2026",
        excerpt:
          "Gợi ý những set đồ đơn giản nhưng vẫn giữ được vẻ ngoài gọn gàng và có gu.",
        imageUrl:
          "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=900&q=80",
      },
      {
        title: "10 cách phối áo khoác da cho phong cách nam tính",
        date: "01/03/2026",
        excerpt:
          "Bí quyết chọn form, màu sắc và phụ kiện đi kèm để tổng thể nổi bật hơn.",
        imageUrl:
          "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80",
      },
      {
        title: "Quần ống rộng nên kết hợp với item nào?",
        date: "01/03/2026",
        excerpt:
          "Những công thức phối đồ cân bằng tỉ lệ cơ thể cho look hiện đại, dễ mặc.",
        imageUrl:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
      },
    ],
    trendingKeywords: [
      "smartjean",
      "áo thun",
      "áo polo",
      "quần short",
      "áo khoác",
      "quần tây",
    ],
  },
};
