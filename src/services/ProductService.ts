import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  toSlug,
  updateBasic,
} from "./mockAdminData";

export const productApi = {
  getAll: () =>
    mockResponse({ data: mockAdminData.products.filter((item) => !item.deletedAt) }),
  getDeleted: () =>
    mockResponse({ data: mockAdminData.products.filter((item) => !!item.deletedAt) }),
  // ProductDetail reads res.data.product (với variants đã nhúng) — trả về { product: ... }
  getDetailById: (id: string) =>
    mockResponse({ product: mockAdminData.products.find((item) => item._id === id) }),
  create: (data: any) => {
    const category = mockAdminData.categories.find((item) => item._id === data.category);
    const brand = mockAdminData.brands.find((item) => item._id === data.brand);
    const entity = buildEntity(
      mockAdminData.products as any,
      {
        ...data,
        slug: toSlug(data.name || "product"),
        category: category ? { _id: category._id, name: category.name } : data.category,
        brand: brand ? { _id: brand._id, name: brand.name } : data.brand,
        price: 0,
        stockStatus: "out_of_stock",
        isActive: true,
        deletedAt: null,
      } as any,
      "product"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) => {
    const payload = { ...data } as any;
    if (data.category) {
      const category = mockAdminData.categories.find((item) => item._id === data.category);
      payload.category = category ? { _id: category._id, name: category.name } : data.category;
    }
    if (data.brand) {
      const brand = mockAdminData.brands.find((item) => item._id === data.brand);
      payload.brand = brand ? { _id: brand._id, name: brand.name } : data.brand;
    }
    if (data.name) payload.slug = toSlug(data.name);
    return mockResponse({ success: true, data: updateBasic(mockAdminData.products as any, id, payload) });
  },
  delete: (id: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.products as any, id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.products as any, id) }),
  updateStatus: (id: string, data: { isActive: boolean; cascade?: boolean }) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.products as any, id, { isActive: data.isActive }) }),
  updateStockStatus: (id: string) => {
    const current = mockAdminData.products.find((item) => item._id === id);
    if (current) {
      const next =
        current.stockStatus === "in_stock"
          ? "low_stock"
          : current.stockStatus === "low_stock"
          ? "out_of_stock"
          : "in_stock";
      current.stockStatus = next as any;
    }
    return mockResponse({ success: true, data: current });
  },
  getAllProductUser: () => mockResponse({ data: mockAdminData.products }),
  getAllProductNew: () => mockResponse({ data: mockAdminData.products.slice(0, 1) }),
  getProductById: (id: string) =>
    mockResponse({ data: mockAdminData.products.find((item) => item._id === id) }),
  getRelatedProducts: (productId: string) =>
    mockResponse({ data: mockAdminData.products.filter((item) => item._id !== productId) }),
};
