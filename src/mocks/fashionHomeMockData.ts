import type { Product } from "../services/ProductServiceV2";
import type {
  BrandFilter,
  CategoryFilter,
  ColorFilter,
  SizeFilter,
} from "../services/FilterService";
import type { Coupon } from "../types/coupon";

const now = new Date().toISOString();

const baseCategory = { _id: "cat-fashion", name: "Thời trang" };
const baseBrand = { _id: "brand-fashion", name: "Urban Muse" };

const buildMockProduct = (
  id: string,
  name: string,
  slug: string,
  priceMin: number,
  priceMax: number,
  imageUrl: string,
  salePercentage = 0
): Product => ({
  _id: id,
  name,
  slug,
  description: `${name} - thiết kế hiện đại, dễ phối đồ hằng ngày.`,
  images: [
    {
      url: imageUrl,
      public_id: `${id}-img`,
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
      "Áo Blazer Dáng Suông",
      "ao-blazer-dang-suong",
      890000,
      1190000,
      "https://images.unsplash.com/photo-1483985988355-763728e1935b",
      20
    ),
    buildMockProduct(
      "mock-p2",
      "Đầm Midi Thanh Lịch",
      "dam-midi-thanh-lich",
      690000,
      890000,
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c",
      15
    ),
    buildMockProduct(
      "mock-p3",
      "Áo Sơ Mi Linen Premium",
      "ao-so-mi-linen-premium",
      420000,
      520000,
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
    ),
    buildMockProduct(
      "mock-p4",
      "Túi Đeo Vai Mini",
      "tui-deo-vai-mini",
      550000,
      750000,
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3",
      10
    ),
    buildMockProduct(
      "mock-p5",
      "Váy Xếp Ly Dài",
      "vay-xep-ly-dai",
      640000,
      790000,
      "https://images.unsplash.com/photo-1463100099107-aa0980c362e6"
    ),
    buildMockProduct(
      "mock-p6",
      "Set Phụ Kiện Trang Sức",
      "set-phu-kien-trang-suc",
      290000,
      390000,
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338"
    ),
    buildMockProduct(
      "mock-p7",
      "Áo Thun Oversize",
      "ao-thun-oversize",
      280000,
      350000,
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b"
    ),
    buildMockProduct(
      "mock-p8",
      "Quần Tây Ống Đứng",
      "quan-tay-ong-dung",
      520000,
      680000,
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a"
    ),
  ],
  featuredProducts: [
    buildMockProduct(
      "mock-f1",
      "Áo Khoác Trench Cao Cấp",
      "ao-khoac-trench-cao-cap",
      1290000,
      1590000,
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
      18
    ),
    buildMockProduct(
      "mock-f2",
      "Đầm Dự Tiệc Satin",
      "dam-du-tiec-satin",
      990000,
      1290000,
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae"
    ),
    buildMockProduct(
      "mock-f3",
      "Túi Tote Da Mềm",
      "tui-tote-da-mem",
      790000,
      990000,
      "https://images.unsplash.com/photo-1591561954557-26941169b49e"
    ),
    buildMockProduct(
      "mock-f4",
      "Bộ Trang Sức Ngọc Trai",
      "bo-trang-suc-ngoc-trai",
      450000,
      680000,
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638"
    ),
  ],
  bestSellers: [
    buildMockProduct(
      "mock-b1",
      "Áo Len Cổ Tròn",
      "ao-len-co-tron",
      390000,
      490000,
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105"
    ),
    buildMockProduct(
      "mock-b2",
      "Chân Váy Chữ A",
      "chan-vay-chu-a",
      360000,
      460000,
      "https://images.unsplash.com/photo-1583496661160-fb5886a13d77"
    ),
    buildMockProduct(
      "mock-b3",
      "Vòng Cổ Layer",
      "vong-co-layer",
      220000,
      320000,
      "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0"
    ),
    buildMockProduct(
      "mock-b4",
      "Kính Mát Retro",
      "kinh-mat-retro",
      280000,
      380000,
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083"
    ),
    buildMockProduct(
      "mock-b5",
      "Áo Croptop Gân",
      "ao-croptop-gan",
      260000,
      320000,
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1"
    ),
  ],
  newArrivals: [
    buildMockProduct(
      "mock-n1",
      "Áo Cardigan Mỏng",
      "ao-cardigan-mong",
      420000,
      560000,
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b"
    ),
    buildMockProduct(
      "mock-n2",
      "Set Nhẫn Tối Giản",
      "set-nhan-toi-gian",
      180000,
      260000,
      "https://images.unsplash.com/photo-1617038220135-c23f0f6a4df5"
    ),
    buildMockProduct(
      "mock-n3",
      "Áo Sơ Mi Lụa",
      "ao-so-mi-lua",
      560000,
      720000,
      "https://images.unsplash.com/photo-1551163943-3f6a855d1153"
    ),
    buildMockProduct(
      "mock-n4",
      "Túi Clutch Dự Tiệc",
      "tui-clutch-du-tiec",
      490000,
      690000,
      "https://images.unsplash.com/photo-1571513800374-df1bbe650e56",
      12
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
    (item, idx, arr) => arr.findIndex((x) => x._id === item._id) === idx
  );
};

const mockNow = new Date().toISOString();
export const fashionMockCoupons: Coupon[] = [
  {
    _id: "coupon-mock-1",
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
    _id: "coupon-mock-2",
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
  categories: CategoryFilter[];
  brands: BrandFilter[];
  colors: ColorFilter[];
  sizes: SizeFilter[];
  priceRange: { min: number; max: number };
} = {
  categories: [
    { _id: "cat-fashion", name: "Thời trang", slug: "thoi-trang" },
    { _id: "cat-accessory", name: "Phụ kiện", slug: "phu-kien" },
    { _id: "cat-jewelry", name: "Trang sức", slug: "trang-suc" },
  ],
  brands: [
    { _id: "brand-fashion", name: "Urban Muse", slug: "urban-muse" },
    { _id: "brand-mono", name: "Mono Atelier", slug: "mono-atelier" },
  ],
  colors: [
    { _id: "color-black", id: "color-black", name: "Đen", type: "solid", code: "#111111" },
    { _id: "color-white", id: "color-white", name: "Trắng", type: "solid", code: "#F5F5F5" },
    {
      _id: "color-beige-brown",
      id: "color-beige-brown",
      name: "Be/Nâu",
      type: "half",
      colors: ["#E8D9C5", "#8A5A44"],
    },
  ],
  sizes: [
    { _id: "size-s", id: "size-s", value: "S", description: "Phù hợp 45-52kg" },
    { _id: "size-m", id: "size-m", value: "M", description: "Phù hợp 52-60kg" },
    { _id: "size-l", id: "size-l", value: "L", description: "Phù hợp 60-68kg" },
    { _id: "size-xl", id: "size-xl", value: "XL", description: "Phù hợp 68-75kg" },
  ],
  priceRange: { min: 150000, max: 2000000 },
};

export const fashionMockBanners = [
  {
    id: "banner-1",
    imageUrl:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
    alt: "Bộ sưu tập thời trang nữ",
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
    womenLabel: "THỜI TRANG NỮ",
    searchPlaceholder: "Tìm kiếm quần áo, phụ kiện, trang sức...",
    megaMenu: {
      triggerItems: [
        { key: "products", label: "SẢN PHẨM" },
      ],
      panels: {
        products: {
          columns: [
            {
              title: "TẤT CẢ SẢN PHẨM",
              links: [
                { label: "Sản Phẩm Mới", to: "/products?section=new" },
                { label: "Bán Chạy Nhất", to: "/products?section=best" },
                { label: "OUTLET - Sale Up To 50%", to: "/products?section=outlet" },
              ],
            },
            {
              title: "ÁO NAM",
              links: [
                { label: "Áo Thun", to: "/products?section=ao-thun" },
                { label: "Áo Polo", to: "/products?section=ao-polo" },
                { label: "Áo Sơmi", to: "/products?section=ao-somi" },
                { label: "Áo Khoác", to: "/products?section=ao-khoac" },
              ],
            },
            {
              title: "QUẦN NAM",
              links: [
                { label: "Quần Jeans", to: "/products?section=quan-jeans" },
                { label: "Quần Short", to: "/products?section=quan-short" },
                { label: "Quần Kaki & Chino", to: "/products?section=quan-kaki" },
                { label: "Quần Tây", to: "/products?section=quan-tay" },
              ],
            },
            {
              title: "GIÀY & PHỤ KIỆN",
              links: [
                { label: "Giày & Dép", to: "/products?section=giay-dep" },
                { label: "Balo, Túi & Ví", to: "/products?section=tui-vi" },
                { label: "Nón", to: "/products?section=non" },
                { label: "Thắt Lưng", to: "/products?section=that-lung" },
              ],
            },
          ],
          promos: [
            {
              title: "Đồ Hè",
              imageUrl:
                "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
            },
            {
              title: "Retro Sports",
              imageUrl:
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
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
      "Áp dụng mã ưu đãi cho bộ sưu tập quần áo, phụ kiện và trang sức mới nhất của cửa hàng",
    typePercent: "Giảm %",
    typeFixed: "Giảm tiền",
    maxDiscountPrefix: "Tối đa",
    minOrderPrefix: "Đơn tối thiểu",
    expiryPrefix: "HSD:",
    viewAllButton: "Xem tất cả mã giảm giá",
  },
  sections: {
    allProducts: "Khám phá thời trang",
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
    fetchErrorDescription: "Có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại sau.",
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
      "Cửa hàng thời trang hiện đại với đa dạng quần áo, phụ kiện và trang sức, phù hợp cho nhiều phong cách mỗi ngày.",
    categories: {
      men: "Thời trang nam",
      women: "Thời trang nữ",
      accessories: "Phụ kiện",
      jewelry: "Trang sức",
    },
    links: {
      contact: "Liên hệ",
      returns: "Chính sách đổi trả",
      shipping: "Thông tin vận chuyển",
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
      "Freeship don tu 399K",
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
        title: "Mien phi van chuyen",
        description: "Cho don hang tu 399.000d",
      },
      {
        title: "Doi hang tan nha",
        description: "Trong vong 15 ngay",
      },
      {
        title: "Thanh toan COD",
        description: "Yen tam mua sam",
      },
      {
        title: "Hotline ho tro",
        description: "08:30 - 24:00 moi ngay",
      },
    ],
    collections: [
      {
        title: "ICON105 Collection",
        subtitle: "Phong cach toi gian, nhe va thoang",
        imageUrl:
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      },
      {
        title: "Retro Sports",
        subtitle: "Nang dong, tre trung, de phoi",
        imageUrl:
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
      },
      {
        title: "Summer Essentials",
        subtitle: "Do he toi uu cho moi ngay",
        imageUrl:
          "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
      },
    ],
    blogPosts: [
      {
        title: "9 outfit voi quan jeans de ung dung moi ngay",
        date: "01/03/2026",
        excerpt:
          "Goi y nhung set do don gian nhung van giu duoc ve ngoai gon gang va co gu.",
      },
      {
        title: "10 cach phoi ao khoac da cho phong cach nam tinh",
        date: "01/03/2026",
        excerpt:
          "Bi quyet chon form, mau sac va phu kien di kem de tong the noi bat hon.",
      },
      {
        title: "Quan ong rong nen ket hop voi item nao?",
        date: "01/03/2026",
        excerpt:
          "Nhung cong thuc phoi do can bang ty le co the cho look hien dai, de mac.",
      },
    ],
    trendingKeywords: [
      "smartjean",
      "ao thun",
      "ao polo",
      "quan short",
      "ao khoac",
      "quan tay",
    ],
  },
};
