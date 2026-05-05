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
  getVariantById: (variantId: string) =>
    mockResponse({ variant: mockAdminData.variants.find((item) => item._id === variantId) }),
  // Lấy tất cả variants của một sản phẩm cụ thể (kể cả đã xóa nếu cần)
  getByProductId: (productId: string, includeDeleted = false) =>
    mockResponse({
      variants: mockAdminData.variants.filter((v) => {
        const pid = typeof v.product === "string" ? v.product : (v.product as any)._id;
        const matchProduct = pid === productId;
        const matchDeleted = includeDeleted ? true : !v.deletedAt;
        return matchProduct && matchDeleted;
      }),
    }),
  createVariant: (data: any) => {
    const product = mockAdminData.products.find((item) => item._id === data.product);
    const color = mockAdminData.colors.find((item) => item._id === data.color);
    const sizes = (data.sizes || []).map((item: any) => {
      const foundSize = mockAdminData.sizes.find((s) => s._id === item.size);
      return {
        _id: `vs-${Math.random().toString(36).slice(2, 6)}`,
        size: foundSize
          ? { _id: foundSize._id, value: foundSize.value, description: foundSize.description, type: foundSize.type }
          : item.size,
        quantity: Number(item.quantity || 0),
      };
    });
    const price = Number(data.price || 0);
    const costPrice = Number(data.costPrice || 0);
    const percentDiscount = Number(data.percentDiscount || 0);
    const priceFinal = Math.round(price * (1 - percentDiscount / 100));
    const profit = priceFinal - costPrice;
    const entity = buildEntity(
      mockAdminData.variants as any[],
      {
        product: product ? { _id: product._id, name: product.name } : data.product,
        color: color
          ? { _id: color._id, name: color.name, code: color.code, type: color.type, colors: color.colors }
          : data.color,
        price,
        costPrice,
        percentDiscount,
        priceFinal,
        profit,
        sizes,
        isActive: true,
        deletedAt: null,
        imagesvariant: [],
      },
      "variant"
    );
    return mockResponse({ success: true, data: entity });
  },
  updateVariant: (variantId: string, data: any) => {
    const payload = { ...data };
    if (data.price !== undefined || data.costPrice !== undefined || data.percentDiscount !== undefined) {
      const current = mockAdminData.variants.find((v) => v._id === variantId);
      const price = Number(data.price ?? current?.price ?? 0);
      const costPrice = Number(data.costPrice ?? current?.costPrice ?? 0);
      const pct = Number(data.percentDiscount ?? current?.percentDiscount ?? 0);
      payload.priceFinal = Math.round(price * (1 - pct / 100));
      payload.profit = payload.priceFinal - costPrice;
    }
    return mockResponse({ success: true, data: updateBasic(mockAdminData.variants as any[], variantId, payload) });
  },
  deleteVariant: (variantId: string) =>
    mockResponse({ success: true, data: markDeleted(mockAdminData.variants as any[], variantId) }),
  restoreVariant: (variantId: string) =>
    mockResponse({ success: true, data: restoreDeleted(mockAdminData.variants as any[], variantId) }),
  updateStatus: (variantId: string, isActive: boolean) =>
    mockResponse({ success: true, data: updateBasic(mockAdminData.variants as any[], variantId, { isActive }) }),
};
