import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  updateBasic,
} from "./mockAdminData";

export const sizeApi = {
  getAll: () => mockResponse({ data: mockAdminData.sizes.filter((item) => !item.deletedAt) }),
  getDeleted: () =>
    mockResponse({ data: mockAdminData.sizes.filter((item) => !!item.deletedAt) }),
  getById: (id: string) =>
    mockResponse({ data: mockAdminData.sizes.find((item) => item._id === id) }),
  create: (data: any) => {
    const entity = buildEntity(
      mockAdminData.sizes,
      {
        value: Number(data.value || 0),
        description: data.description || "",
        deletedAt: null,
        deletedBy: null,
      } as any,
      "size"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.sizes, id, data) }),
  delete: (id: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.sizes, id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.sizes, id) }),
};
