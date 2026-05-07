import React, { useState, useEffect } from "react";
import { IoIosSearch } from "react-icons/io";
import { sessionUserApi } from "../../../services/SessionUserService";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";

interface Customer {
  customer_id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_data?: { url?: string };
  avatar_url?: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  blocked_at?: string | null;
}

interface Session {
  session_id: string;
  user:
    | string
    | { customer_id: string; name: string; email: string; role: string };
  user_agent: string;
  ip: string;
  created_at: string;
  device?: {
    browser?: {
      name?: string;
    };
  };
}

interface AdminUserApi {
  id: string;
  customer_id?: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  blocked_at?: string | null;
  avatar_url?: string | null;
}

interface AdminSessionApi {
  session_id: string;
  user:
    | string
    | {
        customer_id?: string;
        id?: string;
        name: string;
        email: string;
        role: string;
      };
  user_agent: string;
  ip?: string | null;
  created_at: string;
  device?: {
    browser?: {
      name?: string;
    };
  };
}

const ListCustomerPage: React.FC = () => {
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchCustomers(), fetchSessions()]);
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await sessionUserApi.getAllUsers();
      const users = Array.isArray(res.data?.users) ? res.data.users : [];
      const normalizedUsers: Customer[] = users.map((user: AdminUserApi) => ({
        customer_id: user.id || user.customer_id || "",
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        is_active: user.is_active,
        is_verified: user.is_verified,
        blocked_at: user.blocked_at,
        avatar_url: user.avatar_url,
        avatar_data: user.avatar_url ? { url: user.avatar_url } : undefined,
      }));
      setCustomers(normalizedUsers);
    } catch {
      setCustomers([]);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await sessionUserApi.getAllSessions();
      const sessions = Array.isArray(res.data?.sessions)
        ? res.data.sessions
        : [];
      const normalizedSessions: Session[] = sessions.map(
        (session: AdminSessionApi) => ({
          session_id: session.session_id,
          user: session.user,
          user_agent: session.user_agent,
          ip: session.ip || "Unknown",
          created_at: session.created_at,
          device: session.device,
        }),
      );
      setSessions(normalizedSessions);
    } catch {
      setSessions([]);
    }
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => setIsSearchVisible(true);
  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const getSessionUserId = (user: Session["user"]) =>
    typeof user === "object" && user !== null ? user.customer_id : user;

  const getStatus = (customer: Customer) => {
    if (customer.blocked_at)
      return (
        <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
          Đã khóa
        </span>
      );
    if (!customer.is_active)
      return (
        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
          Ngừng hoạt động
        </span>
      );
    if (!customer.is_verified)
      return (
        <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-semibold">
          Chưa xác thực
        </span>
      );
    return (
      <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
        Đang hoạt động
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    if (role === "admin")
      return (
        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold">
          Admin
        </span>
      );
    return (
      <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-semibold">
        User
      </span>
    );
  };

  const handleLogoutUser = async (userId: string) => {
    setLoadingUserId(userId);
    try {
      await sessionUserApi.logoutUser(userId);
      await fetchSessions();
    } finally {
      setLoadingUserId(null);
    }
  };

  const handleBlockUser = async (customer: Customer) => {
    const isBlocked = !!customer.blocked_at;
    setLoadingUserId(customer.customer_id);
    try {
      await sessionUserApi.blockUser(customer.customer_id, !isBlocked);
      await fetchCustomers();
    } finally {
      setLoadingUserId(null);
    }
  };

  return (
    <div className="p-6 w-full ">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight leading-snug font-sans">
          Danh Sách Khách Hàng
        </h2>

        {!isSearchVisible ? (
          <button
            onClick={toggleSearchVisibility}
            className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 px-5 py-2 rounded-3xl shadow transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-300 active:bg-gray-200"
          >
            <IoIosSearch className="text-xl text-gray-500" />
            <span className="font-medium">Tìm kiếm</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2 w-full max-w-md">
            <IoIosSearch
              onClick={handleBack}
              className="text-gray-400 cursor-pointer text-xl"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Tìm theo tên hoặc email..."
              className="w-full px-4 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        )}
      </div>

      <div className="overflow-x-auto overflow-y-visible shadow rounded-lg">
        <table className="min-w-full bg-white rounded-md overflow-hidden border text-[13px]">
          <thead className="bg-gray-50 text-gray-700 text-xs font-semibold uppercase">
            <tr>
              <th className="py-2.5 px-3 text-left border-b">ID</th>
              <th className="py-2.5 px-3 text-left border-b">Avatar</th>
              <th className="py-2.5 px-3 text-left border-b">Tên Khách Hàng</th>
              <th className="py-2.5 px-3 text-left border-b">Email</th>
              <th className="py-2.5 px-3 text-left border-b">Số ĐT</th>
              <th className="py-2.5 px-3 text-left border-b">Trạng thái</th>
              <th className="py-2.5 px-3 text-left border-b">Vai trò</th>
              <th className="py-2.5 px-3 text-left border-b">Session</th>
              <th className="py-2.5 px-3 text-left border-b">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => {
              return (
                <tr
                  key={customer.customer_id}
                  className="hover:bg-gray-50 border-t"
                >
                  <td className="px-3 py-2.5 text-xs">
                    {customer.customer_id}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex justify-center">
                      {customer.avatar_data?.url ? (
                        <img
                          src={customer.avatar_data.url}
                          alt={customer.name}
                          className="h-8 w-8 rounded-full object-cover border"
                        />
                      ) : (
                        <div className="h-8 w-8 flex items-center justify-center bg-gray-200 rounded-full text-gray-500 text-xs">
                          ?
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs font-medium text-gray-800">
                    {customer.name}
                  </td>
                  <td className="px-3 py-2.5 text-xs">{customer.email}</td>
                  <td className="px-3 py-2.5 text-xs">
                    {customer.phone || "-"}
                  </td>
                  <td className="px-3 py-2.5">{getStatus(customer)}</td>
                  <td className="px-3 py-2.5">{getRoleBadge(customer.role)}</td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">
                    {sessions.filter(
                      (s) => getSessionUserId(s.user) === customer.customer_id,
                    ).length > 0 ? (
                      <>
                        {sessions
                          .filter(
                            (s) =>
                              getSessionUserId(s.user) === customer.customer_id,
                          )
                          .map((s) => (
                            <div key={s.session_id} className="mb-1">
                              <span className="text-xs">
                                {s.device?.browser?.name || "Unknown"} - {s.ip}{" "}
                                <br />
                                {new Date(s.created_at).toLocaleString()}
                              </span>
                            </div>
                          ))}
                      </>
                    ) : (
                      <span className="text-gray-400">Không có session</span>
                    )}
                  </td>
                  <td
                    className="px-3 py-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center">
                      <AdminRowActionMenu
                        items={[
                          ...(sessions.some(
                            (s) =>
                              getSessionUserId(s.user) === customer.customer_id,
                          )
                            ? [
                                {
                                  label:
                                    loadingUserId === customer.customer_id
                                      ? "Đang đăng xuất..."
                                      : "Đăng xuất",
                                  onClick: () =>
                                    handleLogoutUser(customer.customer_id),
                                  disabled:
                                    loadingUserId === customer.customer_id,
                                },
                              ]
                            : []),
                          {
                            label:
                              loadingUserId === customer.customer_id
                                ? "Đang xử lý..."
                                : customer.blocked_at
                                  ? "Mở khóa"
                                  : "Khóa",
                            tone: customer.blocked_at ? "success" : "danger",
                            onClick: () => handleBlockUser(customer),
                            disabled: loadingUserId === customer.customer_id,
                          },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListCustomerPage;
