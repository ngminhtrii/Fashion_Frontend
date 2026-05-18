import { axiosInstanceAuth } from "../utils/axiosIntance";

const IMAGES = "/api/v1/images";
const BRANDS = "/api/v1/brands";

/**
 * Upload brand logo
 * @param brandId - Brand ID
 * @param formData - Form data
 * @returns Updated brand logo
 */
export const uploadBrandLogo = (brandId: string, formData: FormData) => {
  return axiosInstanceAuth.put(`${BRANDS}/${brandId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

/**
 * Remove brand logo
 * @param brandId - Brand ID
 * @returns Updated brand
 */
export const removeBrandLogo = (brandId: string) => {
  return axiosInstanceAuth.delete(`${BRANDS}/${brandId}/logo`);
};

/**
 * Upload product images
 * @param productId - Product ID
 * @param formData - Form data
 * @returns Product images
 */
export const uploadProductImages = (productId: string, formData: FormData) => {
  return axiosInstanceAuth.post(
    `${IMAGES}/products/${productId}/images`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
};

/**
 * Remove product images
 * @param productId - Product ID
 * @param imageIds - Image IDs
 * @returns Product images
 */
export const removeProductImages = (productId: string, imageIds: string[]) => {
  return Promise.all(
    imageIds.map((imageId) =>
      axiosInstanceAuth.delete(
        `${IMAGES}/products/${productId}/images/${imageId}`,
      ),
    ),
  );
};

/**
 * Upload variant images
 * @param variantId - Variant ID
 * @param formData - Form data
 * @returns Variant images
 */
export const uploadVariantImages = (variantId: string, formData: FormData) => {
  return axiosInstanceAuth.post(
    `${IMAGES}/variants/${variantId}/images`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
};

/**
 * Remove variant images
 * @param variantId - Variant ID
 * @param imageIds - Image IDs
 * @returns Variant images
 */
export const removeVariantImages = (variantId: string, imageIds: string[]) => {
  return Promise.all(
    imageIds.map((imageId) =>
      axiosInstanceAuth.delete(
        `${IMAGES}/variants/${variantId}/images/${imageId}`,
      ),
    ),
  );
};

/**
 * Reorder product images
 * @param productId - Product ID
 * @param imageOrders - Image orders
 * @returns Product images
 */
export const reorderProductImages = (
  productId: string,
  imageOrders: Array<{ _id: string; displayOrder: number }>,
) => {
  return axiosInstanceAuth.patch(
    `${IMAGES}/products/${productId}/images/reorder`,
    {
      imageOrders,
    },
  );
};

/**
 * Reorder variant images
 * @param variantId - Variant ID
 * @param imageOrders - Image orders
 * @returns Variant images
 */
export const reorderVariantImages = (
  variantId: string,
  imageOrders: Array<{ _id: string; displayOrder: number }>,
) => {
  return axiosInstanceAuth.patch(
    `${IMAGES}/variants/${variantId}/images/reorder`,
    {
      imageOrders,
    },
  );
};

/**
 * Set product main image
 * @param productId - Product ID
 * @param imageId - Image ID
 * @returns Product main image
 */
export const setProductMainImage = (productId: string, imageId: string) => {
  return axiosInstanceAuth.patch(
    `${IMAGES}/products/${productId}/images/${imageId}/main`,
  );
};

/**
 * Set variant main image
 * @param variantId - Variant ID
 * @param imageId - Image ID
 * @returns Variant main image
 */
export const setVariantMainImage = (variantId: string, imageId: string) => {
  return axiosInstanceAuth.patch(
    `${IMAGES}/variants/${variantId}/images/${imageId}/main`,
  );
};

/**
 * Delete from Cloudinary
 * @returns Cloudinary
 */
export const deleteFromCloudinary = () => {
  throw new Error(
    "Bulk Cloudinary deletion API is not available yet on backend",
  );
};
