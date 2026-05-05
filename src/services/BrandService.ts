import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  toSlug,
  updateBasic,
} from "./mockAdminData";

export const brandApi = {
  getAll: () =>
    mockResponse({ data: mockAdminData.brands.filter((item) => !item.deletedAt) }),
  getDeleted: () =>
    mockResponse({ data: mockAdminData.brands.filter((item) => !!item.deletedAt) }),
  // BrandLogoManager reads res.data.brand.logo — trả về { brand: ... }
  getById: (id: string) =>
    mockResponse({ brand: mockAdminData.brands.find((item) => item._id === id) }),
  create: (data: any) => {
    const entity = buildEntity(
      mockAdminData.brands,
      {
        name: data.name,
        slug: toSlug(data.name || "brand"),
        description: data.description || "",
        logo: { url: "", public_id: "" },
        isActive: true,
        deletedAt: null,
        deletedBy: null,
      },
      "brand"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) => {
    const entity = updateBasic(mockAdminData.brands, id, {
      ...data,
      ...(data.name ? { slug: toSlug(data.name) } : {}),
    });
    return mockResponse({ success: true, data: entity });
  },
  delete: (id: string) => mockResponse({ success: true, data: markDeleted(mockAdminData.brands, id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.brands, id) }),
  updateStatus: (id: string, data: { isActive: boolean; cascade?: boolean }) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.brands, id, { isActive: data.isActive } as any) }),
};
