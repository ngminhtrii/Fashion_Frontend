import { axiosInstanceAuth } from "../utils/axiosIntance";

const USER = "/api/v1/users/admin";

export const sessionUserApi = {
  /**
   * Lấy danh sách người dùng
   * @returns Danh sách người dùng
   */
  getAllUsers: () => axiosInstanceAuth.get(`${USER}/users`),

  /**
   * Lấy người dùng theo ID
   * @param userId - ID người dùng
   * @returns Người dùng
   */
  getUserById: (userId: string) =>
    axiosInstanceAuth.get(`${USER}/users/${userId}`),

  /**
   * Lấy danh sách sessions
   * @returns Danh sách sessions
   */
  getAllSessions: () => axiosInstanceAuth.get(`${USER}/sessions`),

  /**
   * Đăng xuất người dùng
   * @param userId - ID người dùng
   * @returns Người dùng
   */
  logoutUser: (userId: string) =>
    axiosInstanceAuth.delete(`${USER}/users/${userId}/sessions`),

  /**
   * Khóa người dùng
   * @param userId - ID người dùng
   * @param isBlock - Trạng thái khóa
   * @returns Người dùng
   */
  blockUser: (userId: string, isBlock: boolean) =>
    axiosInstanceAuth.patch(`${USER}/users/${userId}/block`, {
      isBlock,
    }),

  /**
   * Đổi vai trò người dùng
   * @param userId - ID người dùng
   * @param role - user | admin | shipper
   */
  updateUserRole: (userId: string, role: "user" | "admin" | "shipper") =>
    axiosInstanceAuth.patch(`${USER}/users/${userId}/role`, { role }),
};
