import { axiosInstanceAuth } from "../utils/axiosIntance";

export const uploadBrandLogo = (brandId: string, formData: FormData) => {
  return axiosInstanceAuth.put(`/api/v1/brands/${brandId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const removeBrandLogo = (brandId: string) => {
  return axiosInstanceAuth.delete(`/api/v1/brands/${brandId}/logo`);
};

export const uploadProductImages = (productId: string, formData: FormData) => {
  return axiosInstanceAuth.post(
    `/api/v1/products/${productId}/images`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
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
  productId: string,
  imageOrders: Array<{ _id: string; displayOrder: number }>,
) => {
  return axiosInstanceAuth.patch(
    `/api/v1/products/${productId}/images/reorder`,
    {
      imageOrders,
    },
  );
};

export const reorderVariantImages = (
  variantId: string,
  imageOrders: Array<{ _id: string; displayOrder: number }>,
) => {
  return axiosInstanceAuth.patch(
    `/api/v1/variants/${variantId}/images/reorder`,
    {
      imageOrders,
    },
  );
};

export const setProductMainImage = (productId: string, imageId: string) => {
  return axiosInstanceAuth.patch(
    `/api/v1/products/${productId}/images/${imageId}/main`,
  );
};

export const setVariantMainImage = (variantId: string, imageId: string) => {
  return axiosInstanceAuth.patch(
    `/api/v1/variants/${variantId}/images/${imageId}/main`,
  );
};

export const deleteFromCloudinary = () => {
  throw new Error(
    "Bulk Cloudinary deletion API is not available yet on backend",
  );
};
