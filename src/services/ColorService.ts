import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  updateBasic,
} from "./mockAdminData";

export const colorApi = {
  getAll: () => mockResponse({ data: mockAdminData.colors.filter((item) => !item.deletedAt) }),
  getDeleted: () =>
    mockResponse({ data: mockAdminData.colors.filter((item) => !!item.deletedAt) }),
  getById: (id: string) =>
    mockResponse({ data: mockAdminData.colors.find((item) => item._id === id) }),
  create: (data: any) => {
    const entity = buildEntity(
      mockAdminData.colors,
      {
        name: data.name,
        type: data.type || "solid",
        code: data.code || null,
        colors: data.colors || [data.code || "#000000"],
        deletedAt: null,
        deletedBy: null,
      },
      "color"
    );
    return mockResponse({ success: true, data: entity });
  },
  update: (id: string, data: any) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.colors, id, data) }),
  delete: (id: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.colors, id) }),
  restore: (id: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.colors, id) }),
};
