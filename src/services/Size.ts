import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  updateBasic,
  type CategoryType,
} from "./mockAdminData";

export const sizeApi = {
  getAll: (params?: { limit?: number }) => {
    const list = mockAdminData.sizes.filter((item) => !item.deletedAt);
    const limited = params?.limit ? list.slice(0, params.limit) : list;
    return mockResponse({ data: limited });
  },
  getDeleted: () =>
    mockResponse({ data: mockAdminData.sizes.filter((item) => !!item.deletedAt) }),
  getById: (id: string) =>
    mockResponse({ data: mockAdminData.sizes.find((item) => item._id === id) }),
  // Lọc sizes theo loại danh mục – dùng trong VariantForm
  getByType: (type: CategoryType) =>
    mockResponse({
      data: mockAdminData.sizes.filter((item) => !item.deletedAt && item.type === type),
    }),
  create: (data: any) => {
    const entity = buildEntity(
      mockAdminData.sizes as any[],
      {
        value: Number(data.value || 0),
        description: data.description || "",
        type: (data.type || "clothing") as CategoryType,
        deletedAt: null,
        deletedBy: null,
      },
      "size"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.sizes as any[], id, data) }),
  delete: (id: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.sizes as any[], id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.sizes as any[], id) }),
};
