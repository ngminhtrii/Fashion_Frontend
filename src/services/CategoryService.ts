import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  toSlug,
  updateBasic,
} from "./mockAdminData";

export const categoryApi = {
  getAll: () =>
    mockResponse({ data: mockAdminData.categories.filter((item) => !item.deletedAt) }),
  getDeleted: () =>
    mockResponse({ data: mockAdminData.categories.filter((item) => !!item.deletedAt) }),
  getById: (id: string) =>
    mockResponse({ data: mockAdminData.categories.find((item) => item._id === id) }),
  create: (data: any) => {
    const entity = buildEntity(
      mockAdminData.categories as any[],
      {
        name: data.name,
        slug: toSlug(data.name || "category"),
        type: data.type || "clothing",
        description: data.description || "",
        isActive: true,
        deletedAt: null,
        deletedBy: null,
      },
      "category"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) =>
    mockResponse({
      success: true,
      data: updateBasic(mockAdminData.categories as any[], id, {
        ...data,
        ...(data.name ? { slug: toSlug(data.name) } : {}),
      }),
    }),
  delete: (id: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.categories as any[], id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.categories as any[], id) }),
  updateStatus: (id: string, data: { isActive: boolean; cascade?: boolean }) =>
    mockResponse({
      success: true,
      data: updateBasic(mockAdminData.categories as any[], id, { isActive: data.isActive }),
    }),
};
