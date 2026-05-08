import { axiosInstanceAuth } from "../utils/axiosIntance";

export const uploadBrandLogo = (brandId: string, formData: FormData) => {
  return axiosInstanceAuth.put(`/api/v1/brands/${brandId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const removeBrandLogo = (brandId: string) => {
  return axiosInstanceAuth.delete(`/api/v1/brands/${brandId}/logo`);
};

export const uploadProductImages = (
  _productId: string,
  _formData: FormData,
) => {
  throw new Error("Product image upload API is not available yet on backend");
};

export const removeProductImages = (productId: string, imageIds: string[]) => {
  return Promise.all(
    imageIds.map((imageId) =>
      axiosInstanceAuth.delete(
        `/api/v1/products/${productId}/images/${imageId}`,
      ),
    ),
  );
};

export const uploadVariantImages = (variantId: string, formData: FormData) => {
  return axiosInstanceAuth.post(
    `/api/v1/variants/${variantId}/images`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
};

export const removeVariantImages = (variantId: string, imageIds: string[]) => {
  return Promise.all(
    imageIds.map((imageId) =>
      axiosInstanceAuth.delete(
        `/api/v1/variants/${variantId}/images/${imageId}`,
      ),
    ),
  );
};

export const reorderProductImages = (
  _productId: string,
  _imageOrders: any[],
) => {
  throw new Error("Product image reorder API is not available yet on backend");
};

export const reorderVariantImages = (
  _variantId: string,
  _imageOrders: any[],
) => {
  throw new Error("Variant image reorder API is not available yet on backend");
};

export const setProductMainImage = (_productId: string, _imageId: string) => {
  throw new Error("Set main product image API is not available yet on backend");
};

export const setVariantMainImage = (_variantId: string, _imageId: string) => {
  throw new Error("Set main variant image API is not available yet on backend");
};

export const deleteFromCloudinary = (_publicIds: string[]) => {
  throw new Error(
    "Bulk Cloudinary deletion API is not available yet on backend",
  );
};
