import { mockAdminData, mockResponse } from "./mockAdminData";

const fakeImage = {
  _id: `img-${Date.now()}`,
  url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
  public_id: `mock-${Date.now()}`,
  isMain: true,
  displayOrder: 0,
};

export const uploadBrandLogo = (brandId: string, formData: FormData) => {
  void formData;
  const brand = mockAdminData.brands.find((item) => item._id === brandId);
  if (brand) brand.logo = { url: fakeImage.url, public_id: fakeImage.public_id };
  return mockResponse({ success: true, data: brand });
};

// Xóa logo brand
export const removeBrandLogo = (brandId: string) => {
  const brand = mockAdminData.brands.find((item) => item._id === brandId);
  if (brand) brand.logo = { url: "", public_id: "" };
  return mockResponse({ success: true, data: brand });
};

// Upload ảnh cho product
export const uploadProductImages = (productId: string, formData: FormData) => {
  void formData;
  const product = mockAdminData.products.find((item) => item._id === productId) as any;
  if (product) {
    product.images = [...(product.images || []), { ...fakeImage }];
  }
  return mockResponse({ success: true, data: product });
};

// Xóa ảnh product (body: { imageIds: string[] })
export const removeProductImages = (productId: string, imageIds: string[]) => {
  const product = mockAdminData.products.find((item) => item._id === productId) as any;
  if (product?.images) {
    product.images = product.images.filter((item: any) => !imageIds.includes(item._id));
  }
  return mockResponse({ success: true, data: product });
};

// Upload ảnh cho variant
export const uploadVariantImages = (variantId: string, formData: FormData) => {
  void formData;
  const variant = mockAdminData.variants.find((item) => item._id === variantId) as any;
  if (variant) {
    variant.imagesvariant = [...(variant.imagesvariant || []), { ...fakeImage }];
  }
  return mockResponse({ success: true, data: variant });
};

// Xóa ảnh variant (body: { imageIds: string[] })
export const removeVariantImages = (variantId: string, imageIds: string[]) => {
  const variant = mockAdminData.variants.find((item) => item._id === variantId) as any;
  if (variant?.imagesvariant) {
    variant.imagesvariant = variant.imagesvariant.filter(
      (item: any) => !imageIds.includes(item._id)
    );
  }
  return mockResponse({ success: true, data: variant });
};

// Sắp xếp ảnh product (body: { imageOrders: { _id: string, displayOrder: number }[] })
export const reorderProductImages = (productId: string, imageOrders: any[]) =>
  mockResponse({ success: true, productId, imageOrders });

// Sắp xếp ảnh variant (body: { imageOrders: { _id: string, displayOrder: number }[] })
export const reorderVariantImages = (variantId: string, imageOrders: any[]) =>
  mockResponse({ success: true, variantId, imageOrders });

// Đặt ảnh chính cho product (body: { imageId: string })
export const setProductMainImage = (productId: string, imageId: string) =>
  mockResponse({ success: true, productId, imageId });

// Đặt ảnh chính cho variant (body: { imageId: string })
export const setVariantMainImage = (variantId: string, imageId: string) =>
  mockResponse({ success: true, variantId, imageId });

// Xóa ảnh trực tiếp từ Cloudinary (body: { publicIds: string[] })
export const deleteFromCloudinary = (publicIds: string[]) =>
  mockResponse({ success: true, publicIds });
