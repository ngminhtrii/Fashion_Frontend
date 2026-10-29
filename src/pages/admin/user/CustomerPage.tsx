import React, { useMemo, useState, useEffect } from "react";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { sessionUserApi } from "../../../repositories/session-user.repository";
import AdminRowActionMenu from "../../../components/admin/AdminRowActionMenu";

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

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (customer) =>
        customer.name?.toLowerCase().includes(q) ||
        customer.email?.toLowerCase().includes(q),
    );
  }, [customers, searchQuery]);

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
        <span className="inline-flex items-center justify-center text-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-600/10">
          Đã khóa
        </span>
      );
    if (!customer.is_active)
      return (
        <span className="inline-flex items-center justify-center text-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/10">
          Ngừng hoạt động
        </span>
      );
    if (!customer.is_verified)
      return (
        <span className="inline-flex items-center justify-center text-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/15">
          Chưa xác thực
        </span>
      );
    return (
      <span className="inline-flex items-center justify-center text-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/10">
        Đang hoạt động
      </span>
    );
  };

  const getRoleBadge = (role: string) => {
    if (role === "admin")
      return (
        <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-600/10">
          Admin
        </span>
      );
    if (role === "shipper")
      return (
        <span className="inline-flex items-center rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-600/10">
          Shipper
        </span>
      );
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/10">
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

  const isListEmpty = customers.length === 0;
  const isFilterEmpty =
    filteredCustomers.length === 0 &&
    customers.length > 0 &&
    searchQuery.trim();

  return (
    <div className="min-h-full w-full bg-slate-50/80 font-sans">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách khách hàng
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            {!isSearchVisible ? (
              <button
                type="button"
                onClick={toggleSearchVisibility}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors duration-200 hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                <IoIosSearch className="text-lg text-slate-500" aria-hidden />
                Tìm kiếm
              </button>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md">
                <button
                  type="button"
                  onClick={handleBack}
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 hover:bg-slate-200/80 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  aria-label="Đóng tìm kiếm"
                >
                  <IoIosSearch className="text-xl" aria-hidden />
                </button>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Tìm theo tên hoặc email..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
          </div>
        </div>

        <div className="w-full overflow-x-auto overflow-y-visible rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="panel-data-table min-w-full table-fixed text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-20 whitespace-nowrap px-3 py-3 text-center sm:px-4">
                  Mã KH
                </th>
                <th className="w-20 px-3 py-3 text-center sm:px-4">Ảnh</th>
                <th className="min-w-[140px] px-3 py-3 sm:px-4">Tên KH</th>
                <th className="min-w-[170px] px-3 py-3 sm:px-4">Email</th>
                <th className="min-w-[120px] px-3 py-3 sm:px-4">SĐT</th>
                <th className="w-44 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-28 px-3 py-3 sm:px-4">Vai trò</th>
                <th className="min-w-[180px] px-3 py-3 sm:px-4">
                  Đăng nhập gần nhất
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((customer) => {
                const customerSessions = sessions.filter(
                  (s) => getSessionUserId(s.user) === customer.customer_id,
                );
                const hasSession = customerSessions.length > 0;

                return (
                  <tr
                    key={customer.customer_id}
                    className="transition-colors duration-150 hover:bg-slate-50/90"
                  >
                    <td className="px-3 py-3 text-center font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                      <span
                        className="block max-w-[4.5rem] truncate"
                        title={customer.customer_id}
                      >
                        {customer.customer_id}
                      </span>
                    </td>
                    <td className="px-3 py-3 sm:px-4">
                      <div className="flex justify-center">
                        {customer.avatar_data?.url ? (
                          <img
                            src={customer.avatar_data.url}
                            alt={customer.name}
                            className="h-9 w-9 rounded-full border border-slate-200 object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-500">
                            ?
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                      {customer.name}
                    </td>
                    <td className="break-all px-3 py-3 text-slate-700 sm:px-4">
                      {customer.email}
                    </td>
                    <td className="break-words px-3 py-3 text-slate-700 sm:px-4">
                      {customer.phone || "-"}
                    </td>
                    <td className="px-3 py-3 sm:px-4">{getStatus(customer)}</td>
                    <td className="px-3 py-3 sm:px-4">
                      {getRoleBadge(customer.role)}
                    </td>
                    <td className="break-words px-3 py-3 text-xs text-slate-600 sm:px-4">
                      {hasSession ? (
                        <div className="space-y-2">
                          {/* <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-600/10">
                            {customerSessions.length} session
                          </span> */}
                          <div className="space-y-1.5">
                            {customerSessions.map((s) => (
                              <div key={s.session_id}>
                                <p className="break-all text-xs text-slate-700">
                                  {s.device?.browser?.name || "Unknown"}{" "}
                                  <span className="text-slate-400">·</span>{" "}
                                  {s.ip}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {new Date(s.created_at).toLocaleString()}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Không có session</span>
                      )}
                    </td>
                    <td
                      className="px-3 py-3 sm:px-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex justify-center">
                        <AdminRowActionMenu
                          items={[
                            ...(hasSession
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
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy khách hàng
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm.
                          </p>
                          <button
                            type="button"
                            onClick={handleBack}
                            className="mt-4 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                          >
                            Xóa tìm kiếm
                          </button>
                        </>
                      ) : isListEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Chưa có khách hàng
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            Danh sách khách hàng sẽ hiển thị tại đây khi có dữ
                            liệu.
                          </p>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ListCustomerPage;
