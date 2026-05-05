import { mockAdminData, mockResponse } from "./mockAdminData";

export const sessionUserApi = {
  getAllUsers: () => mockResponse({ users: mockAdminData.users }),
  getUserById: (userId: string) =>
    mockResponse({ data: mockAdminData.users.find((item) => item._id === userId) }),
  getAllSessions: () => mockResponse({ sessions: mockAdminData.sessions }),
  logoutUser: (userId: string) => {
    mockAdminData.sessions = mockAdminData.sessions.filter((item) => {
      const currentUserId = typeof item.user === "object" ? item.user._id : item.user;
      return currentUserId !== userId;
    });
    return mockResponse({ success: true });
  },
  blockUser: (userId: string, isBlock: boolean) => {
    const user = mockAdminData.users.find((item) => item._id === userId);
    if (user) {
      user.blockedAt = isBlock ? new Date().toISOString() : null;
      user.isActive = !isBlock;
    }
    return mockResponse({ success: true, data: user });
  },
};
