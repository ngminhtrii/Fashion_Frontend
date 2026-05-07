import { axiosInstanceAuth } from "../utils/axiosIntance";

export const sessionUserApi = {
  getAllUsers: () => axiosInstanceAuth.get("/api/v1/users/admin/users"),
  getUserById: (userId: string) =>
    axiosInstanceAuth.get(`/api/v1/users/admin/users/${userId}`),
  getAllSessions: () => axiosInstanceAuth.get("/api/v1/users/admin/sessions"),
  logoutUser: (userId: string) =>
    axiosInstanceAuth.delete(`/api/v1/users/admin/users/${userId}/sessions`),
  blockUser: (userId: string, isBlock: boolean) =>
    axiosInstanceAuth.patch(`/api/v1/users/admin/users/${userId}/block`, { is_block: isBlock }),
};
