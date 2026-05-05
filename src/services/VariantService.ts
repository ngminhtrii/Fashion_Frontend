import {
  buildEntity,
  markDeleted,
  mockAdminData,
  mockResponse,
  restoreDeleted,
  updateBasic,
} from "./mockAdminData";

export const variantApi = {
  getAllVariants: () =>
    mockResponse({
      variants: mockAdminData.variants.filter((item) => !item.deletedAt),
      variant: mockAdminData.variants[0],
    }),
  getDeletedVariants: () =>
    mockResponse({
      variants: mockAdminData.variants.filter((item) => !!item.deletedAt),
    }),
  createVariant: (data: any) => {
    const product = mockAdminData.products.find((item) => item._id === data.product);
    const color = mockAdminData.colors.find((item) => item._id === data.color);
    const sizes = (data.sizes || []).map((item: any) => {
      const foundSize = mockAdminData.sizes.find((size) => size._id === item.size);
      return {
        size: foundSize ? { _id: foundSize._id, value: foundSize.value } : item.size,
        quantity: Number(item.quantity || 0),
      };
    });
    const entity = buildEntity(
      mockAdminData.variants as any,
      {
        ...data,
        product: product ? { _id: product._id, name: product.name } : data.product,
        color: color
          ? { _id: color._id, name: color.name, code: color.code, type: color.type, colors: color.colors }
          : data.color,
        sizes,
        isActive: true,
        deletedAt: null,
        imagesvariant: [],
      },
      "variant"
    );
    return mockResponse({ success: true, data: entity });
  },
  updateVariant: (variantId: string, data: any) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.variants as any, variantId, data) }),
  deleteVariant: (variantId: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.variants as any, variantId) }),
  restoreVariant: (variantId: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.variants as any, variantId) }),
  updateStatus: (variantId: string, isActive: boolean) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.variants as any, variantId, { isActive }) }),
  getVariantById: (variantId: string) =>
    mockResponse({ variant: mockAdminData.variants.find((item) => item._id === variantId) }),
};
