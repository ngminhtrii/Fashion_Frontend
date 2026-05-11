import { axiosInstanceAuth } from "../utils/axiosIntance";

export interface ProfileResponse {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  avatarUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddressResponse {
  id: string;
  name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

export interface UpsertAddressPayload {
  name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
  isDefault?: boolean;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const inforApi = {
  getProfile: () =>
    axiosInstanceAuth.get<ApiEnvelope<ProfileResponse>>("/api/v1/users/profile"),

  getAddresses: () =>
    axiosInstanceAuth.get<ApiEnvelope<AddressResponse[]>>("/api/v1/users/addresses"),

  // Cập nhật thông tin người dùng
  updateProfile: (data: UpdateProfilePayload) =>
    axiosInstanceAuth.put<ApiEnvelope<ProfileResponse>>("/api/v1/users/profile", data),
  // Cập nhật avatar (form-data)
  updateAvatar: (formData: FormData) =>
    axiosInstanceAuth.post(
      "/api/v1/images/avatar",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    ),

  // Xóa avatar
  deleteAvatar: () =>
    axiosInstanceAuth.delete("/api/v1/images/avatar"),

  // Thêm địa chỉ mới
  addAddress: (data: UpsertAddressPayload) =>
    axiosInstanceAuth.post<ApiEnvelope<AddressResponse>>("/api/v1/users/addresses", data),

  // Cập nhật địa chỉ
  updateAddress: (addressId: string, data: Partial<UpsertAddressPayload>) =>
    axiosInstanceAuth.put(
      `/api/v1/users/addresses/${addressId}`,
      data,
    ),

  // Xóa địa chỉ
  deleteAddress: (addressId: string) =>
    axiosInstanceAuth.delete(`/api/v1/users/addresses/${addressId}`),
};
