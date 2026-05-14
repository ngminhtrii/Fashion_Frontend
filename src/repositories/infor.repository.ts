import type { UpsertAddressRequest } from "../models/request/upsert-address-request.model";
import type { UpdateProfileRequest } from "../models/request/update-profile-request.model";
import type { AddressResponse } from "../models/response/address-response.model";
import type { AuthResponse } from "../models/response/auth-response.model";
import type { ProfileResponse } from "../models/response/profile-response.model";
import { axiosInstanceAuth } from "../utils/axiosIntance";

const USERS = "/api/v1/users";

export const inforApi = {
  /**
   * Lấy thông tin người dùng
   * @returns Thông tin người dùng
   */
  getProfile: () =>
    axiosInstanceAuth.get<AuthResponse<ProfileResponse>>(`${USERS}/profile`),

  /**
   * Lấy danh sách địa chỉ người dùng
   * @returns Danh sách địa chỉ người dùng
   */
  getAddresses: () =>
    axiosInstanceAuth.get<AuthResponse<AddressResponse[]>>(
      `${USERS}/addresses`,
    ),

  /**
   * Cập nhật thông tin người dùng
   * @param data - Dữ liệu cập nhật thông tin người dùng
   * @returns Thông tin người dùng
   */
  updateProfile: (data: UpdateProfileRequest) =>
    axiosInstanceAuth.put<AuthResponse<ProfileResponse>>(
      `${USERS}/profile`,
      data,
    ),

  /**
   * Cập nhật avatar người dùng
   * @param formData - Dữ liệu cập nhật avatar người dùng
   * @returns Avatar người dùng
   */
  updateAvatar: (formData: FormData) =>
    axiosInstanceAuth.post("/api/v1/images/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  /**
   * Xóa avatar người dùng
   * @returns Avatar người dùng
   */
  deleteAvatar: () => axiosInstanceAuth.delete("/api/v1/images/avatar"),

  /**
   * Thêm địa chỉ người dùng
   * @param data - Dữ liệu thêm địa chỉ người dùng
   * @returns Địa chỉ người dùng
   */
  addAddress: (data: UpsertAddressRequest) =>
    axiosInstanceAuth.post<AuthResponse<AddressResponse>>(
      `${USERS}/addresses`,
      data,
    ),

  /**
   * Cập nhật địa chỉ người dùng
   * @param addressId - ID địa chỉ người dùng
   * @param data - Dữ liệu cập nhật địa chỉ người dùng
   * @returns Địa chỉ người dùng
   */
  updateAddress: (addressId: string, data: Partial<UpsertAddressRequest>) =>
    axiosInstanceAuth.put(`${USERS}/addresses/${addressId}`, data),

  /**
   * Xóa địa chỉ người dùng
   * @param addressId - ID địa chỉ người dùng
   * @returns Địa chỉ người dùng
   */
  deleteAddress: (addressId: string) =>
    axiosInstanceAuth.delete(`${USERS}/addresses/${addressId}`),
};
