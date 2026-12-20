import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCamera, FaMapMarkerAlt, FaPen } from "react-icons/fa";
import toast from "react-hot-toast";
import type { AddressResponse } from "../../../../models/response/address-response.model";
import type { ProfileResponse } from "../../../../models/response/profile-response.model";
import { inforApi } from "../../../../repositories/infor.repository";
import Cookie from "js-cookie";

interface Address {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  addressDetail: string;
  isDefault: boolean;
  _id: string;
}

interface User {
  avatarUrl?: string | null;
  name: string;
  email: string;
  notifyNewProducts: boolean;
  addresses: Address[];
}

const mapAddress = (address: AddressResponse): Address => ({
  fullName: address.name,
  phone: address.phone,
  province: address.province,
  district: address.district,
  ward: address.ward,
  addressDetail: address.detail,
  isDefault: address.isDefault,
  _id: address.id,
});

const mapUser = (profile: ProfileResponse, addresses: Address[]): User => ({
  avatarUrl: profile.avatarUrl,
  name: profile.name,
  email: profile.email,
  notifyNewProducts: profile.notifyNewProducts === true,
  addresses,
});

const getDigestWeekday = (label?: string) =>
  label?.replace(/\s+lúc\s+\d{1,2}:\d{2}$/i, "").trim() || "Chủ nhật";

type AddressFieldKey =
  | "fullName"
  | "phone"
  | "province"
  | "district"
  | "ward"
  | "addressDetail";

const ADDRESS_FIELDS: { key: AddressFieldKey; label: string }[] = [
  { key: "fullName", label: "Họ và tên người nhận" },
  { key: "phone", label: "Số điện thoại" },
  { key: "province", label: "Tỉnh / Thành phố" },
  { key: "district", label: "Quận / Huyện" },
  { key: "ward", label: "Phường / Xã" },
  { key: "addressDetail", label: "Địa chỉ chi tiết" },
];

const getAddressInputType = (field: AddressFieldKey) =>
  field === "phone" ? "tel" : "text";

const getAddressAutoComplete = (field: AddressFieldKey) => {
  switch (field) {
    case "fullName":
      return "name";
    case "phone":
      return "tel";
    case "addressDetail":
      return "street-address";
    default:
      return "address-level2";
  }
};

const UserForm: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAddress, setNewAddress] = useState<Address>({
    fullName: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    addressDetail: "",
    isDefault: false,
    _id: "",
  });
  const [editName, setEditName] = useState<string>("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [savingNotify, setSavingNotify] = useState(false);
  const [digestWhen, setDigestWhen] = useState("Chủ nhật");

  useEffect(() => {
    const token =
      localStorage.getItem("accessToken") ||
      localStorage.getItem("token") ||
      Cookie.get("token");
    if (!token || token === "null" || token === "undefined") {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const [profileRes, addressesRes] = await Promise.all([
          inforApi.getProfile(),
          inforApi.getAddresses(),
        ]);
        const mappedAddresses = (addressesRes.data.data || []).map(mapAddress);
        const mappedUser = mapUser(profileRes.data.data, mappedAddresses);
        setUser(mappedUser);
        setEditName(mappedUser.name);
        if (profileRes.data.data.newProductDigestLabel) {
          setDigestWhen(
            getDigestWeekday(profileRes.data.data.newProductDigestLabel),
          );
        }
      } catch (error: unknown) {
        const status =
          error && typeof error === "object" && "response" in error
            ? (error as { response?: { status?: number } }).response?.status
            : undefined;

        if (status === 401) {
          navigate("/login");
        }
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const formData = new FormData();
        formData.append("avatar", e.target.files[0]);
        await inforApi.updateAvatar(formData);
        const profileRes = await inforApi.getProfile();
        setUser((prev) =>
          prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
        );
        setEditName(profileRes.data.data.name);
        toast.success("Đã cập nhật ảnh đại diện");
      } catch {
        toast.error("Không thể cập nhật ảnh đại diện");
      }
    }
  };

  // /**
  //  * Handle delete avatar
  //  * @returns void
  //  */
  // const handleDeleteAvatar = async () => {
  //   try {
  //     await inforApi.deleteAvatar();
  //     const profileRes = await inforApi.getProfile();
  //     setUser((prev) =>
  //       prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
  //     );
  //     setEditName(profileRes.data.data.name);
  //     toast.success("Đã xóa ảnh đại diện");
  //   } catch {
  //     toast.error("Không thể xóa ảnh đại diện");
  //   }
  // };

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await inforApi.updateProfile({ name: editName });
      const profileRes = await inforApi.getProfile();
      setUser((prev) =>
        prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
      );
      setEditName(profileRes.data.data.name);
      setIsEditingName(false);
      toast.success("Đã cập nhật tên hiển thị");
    } catch {
      toast.error("Không thể cập nhật tên hiển thị");
    }
  };

  const handleToggleNewProducts = async (enabled: boolean) => {
    if (!user || savingNotify) return;
    const previous = user.notifyNewProducts;
    setUser({ ...user, notifyNewProducts: enabled });
    setSavingNotify(true);
    try {
      await inforApi.updateProfile({ notifyNewProducts: enabled });
      toast.success(
        enabled
          ? `Đã bật email sản phẩm mới mỗi ${digestWhen}`
          : "Đã tắt email sản phẩm mới",
      );
    } catch {
      setUser((prev) =>
        prev ? { ...prev, notifyNewProducts: previous } : prev,
      );
      toast.error("Không thể cập nhật thông báo email");
    } finally {
      setSavingNotify(false);
    }
  };

  const handleUpdateAddress = async (addr: Address) => {
    try {
      await inforApi.updateAddress(addr._id, {
        name: addr.fullName,
        phone: addr.phone,
        province: addr.province,
        district: addr.district,
        ward: addr.ward,
        detail: addr.addressDetail,
        isDefault: addr.isDefault,
      });
      const addressesRes = await inforApi.getAddresses();
      const mappedAddresses = (addressesRes.data.data || []).map(mapAddress);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              addresses: mappedAddresses,
            }
          : prev,
      );
      toast.success("Đã cập nhật địa chỉ");
    } catch {
      toast.error("Không thể cập nhật địa chỉ");
    }
  };

  const inputClassName =
    "w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 outline-none transition-colors duration-200 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500";

  /**
   * Handle add address
   * @param e - React.FormEvent
   * @returns void
   */
  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await inforApi.addAddress({
        name: newAddress.fullName,
        phone: newAddress.phone,
        province: newAddress.province,
        district: newAddress.district,
        ward: newAddress.ward,
        detail: newAddress.addressDetail,
        isDefault: newAddress.isDefault,
      });
      setIsAddModalOpen(false);
      setNewAddress({
        fullName: "",
        phone: "",
        province: "",
        district: "",
        ward: "",
        addressDetail: "",
        isDefault: false,
        _id: "",
      });
      const addressesRes = await inforApi.getAddresses();
      const mappedAddresses = (addressesRes.data.data || []).map(mapAddress);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              addresses: mappedAddresses,
            }
          : prev,
      );
      toast.success("Đã thêm địa chỉ mới");
    } catch {
      toast.error("Không thể thêm địa chỉ");
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await inforApi.deleteAddress(addressId);
      const addressesRes = await inforApi.getAddresses();
      const mappedAddresses = (addressesRes.data.data || []).map(mapAddress);
      setUser((prev) =>
        prev
          ? {
              ...prev,
              addresses: mappedAddresses,
            }
          : prev,
      );
      toast.success("Đã xóa địa chỉ");
    } catch {
      toast.error("Không thể xóa địa chỉ");
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center rounded-lg bg-white p-12 shadow-md">
        <div className="text-center">
          <div className="mx-auto inline-block h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
          <p className="mt-3 text-sm text-gray-600">
            Đang tải thông tin tài khoản...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="text-lg font-semibold text-gray-900">Hồ sơ cá nhân</h2>

        <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex flex-col items-center md:w-48 md:flex-shrink-0">
            <div className="relative group">
              <img
                src={
                  user.avatarUrl ||
                  "https://ui-avatars.com/api/?name=" +
                    encodeURIComponent(user.name)
                }
                alt="Ảnh đại diện người dùng"
                className="h-28 w-28 cursor-pointer rounded-full border-2 border-gray-200 object-cover transition-opacity duration-200 group-hover:opacity-90"
                onClick={() => document.getElementById("avatarInput")?.click()}
                title="Nhấn để đổi ảnh đại diện"
              />
              <input
                id="avatarInput"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => document.getElementById("avatarInput")?.click()}
                className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow-md transition-colors duration-200 hover:bg-blue-700"
                title="Đổi ảnh đại diện"
              >
                <FaCamera className="text-sm" />
              </button>
            </div>
            {/* {user.avatarUrl && (
              <button
                type="button"
                onClick={handleDeleteAvatar}
                className="mt-3 flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 transition-colors duration-200 hover:text-red-700"
              >
                <FaTrash className="text-xs" />
                Xóa ảnh
              </button>
            )} */}
            {/* <p className="mt-2 text-center text-xs text-gray-500">
              Nhấn ảnh hoặc biểu tượng máy ảnh để đổi avatar
            </p> */}
          </div>

          <div className="flex-1 border-t border-gray-100 pt-6 md:border-t-0 md:border-l md:pl-6 md:pt-0">
            {isEditingName ? (
              <form
                onSubmit={handleUpdateName}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <label className="flex-1">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    Tên hiển thị
                  </span>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={inputClassName}
                    autoFocus
                    autoComplete="name"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
                  >
                    Lưu
                  </button>
                  <button
                    type="button"
                    className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                    onClick={() => {
                      setEditName(user.name);
                      setIsEditingName(false);
                    }}
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Tên hiển thị
                  </p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">
                    {user.name}
                  </p>
                  <p className="mt-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                    Email
                  </p>
                  <p className="mt-1 text-sm text-gray-600">{user.email}</p>
                </div>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-100"
                  onClick={() => setIsEditingName(true)}
                >
                  <FaPen className="text-xs" />
                  Chỉnh sửa tên
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-lg bg-white p-6 shadow-md">
        <h2 className="text-lg font-semibold text-gray-900">Thông báo email</h2>
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 cursor-pointer accent-blue-600"
            checked={user.notifyNewProducts}
            disabled={savingNotify}
            onChange={(e) => handleToggleNewProducts(e.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium text-gray-900">
              Nhận email khi shop có sản phẩm mới
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-gray-600">
              Mặc định tắt. Khi bật, mỗi {digestWhen} bạn nhận một email tổng
              hợp sản phẩm mới trong tuần. Thời điểm gửi có thể thay đổi. Tuần
              không có sản phẩm mới thì không gửi.
            </span>
          </span>
        </label>
      </section>

      <section className="mt-6 rounded-lg bg-white p-6 shadow-md">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FaMapMarkerAlt className="text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Địa chỉ giao hàng
            </h2>
          </div>
          <button
            className="cursor-pointer self-start rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
            onClick={() => setIsAddModalOpen(true)}
            type="button"
          >
            + Thêm địa chỉ
          </button>
        </div>

        {user.addresses && user.addresses.length > 0 ? (
          <ul className="space-y-3">
            {user.addresses.map((addr) => (
              <li
                key={addr._id}
                className={`rounded-lg border p-4 transition-colors duration-200 ${
                  addr.isDefault
                    ? "border-blue-200 bg-blue-50"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {addr.fullName}
                      </p>
                      <span className="text-gray-400">|</span>
                      <p className="text-sm text-gray-700">{addr.phone}</p>
                      {addr.isDefault && (
                        <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                          Mặc định
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {addr.addressDetail}, {addr.ward}, {addr.district},{" "}
                      {addr.province}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start">
                    <button
                      className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                      onClick={() => {
                        setEditingAddress(addr);
                        setIsModalOpen(true);
                      }}
                      type="button"
                    >
                      Sửa
                    </button>
                    <button
                      className="cursor-pointer rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 transition-colors duration-200 hover:bg-red-100"
                      onClick={() => handleDeleteAddress(addr._id)}
                      type="button"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
            <FaMapMarkerAlt className="mx-auto text-2xl text-gray-400" />
            <p className="mt-3 text-sm text-gray-600">
              Chưa có địa chỉ nào. Hãy thêm địa chỉ để thanh toán nhanh hơn.
            </p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="mt-4 cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
            >
              Thêm địa chỉ đầu tiên
            </button>
          </div>
        )}
      </section>

      {isModalOpen && editingAddress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Chỉnh sửa địa chỉ"
        >
          <div className="w-full max-w-xl rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">
              Chỉnh sửa địa chỉ
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editingAddress) {
                  await handleUpdateAddress(editingAddress);
                  setIsModalOpen(false);
                }
              }}
              className="mt-4 space-y-3"
            >
              {ADDRESS_FIELDS.map(({ key, label }) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </span>
                  <input
                    type={getAddressInputType(key)}
                    placeholder={label}
                    value={editingAddress[key]}
                    onChange={(e) =>
                      setEditingAddress({
                        ...editingAddress,
                        [key]: e.target.value,
                      })
                    }
                    className={inputClassName}
                    autoComplete={getAddressAutoComplete(key)}
                  />
                </label>
              ))}

              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <input
                  type="checkbox"
                  checked={editingAddress.isDefault}
                  onChange={(e) =>
                    setEditingAddress({
                      ...editingAddress,
                      isDefault: e.target.checked,
                    })
                  }
                />
                <span className="text-sm text-gray-700">Đặt làm mặc định</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
                >
                  Lưu địa chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Thêm địa chỉ mới"
        >
          <div className="w-full max-w-xl rounded-lg bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">
              Thêm địa chỉ mới
            </h3>
            <form onSubmit={handleAddAddress} className="mt-4 space-y-3">
              {ADDRESS_FIELDS.map(({ key, label }) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    {label}
                  </span>
                  <input
                    type={getAddressInputType(key)}
                    placeholder={label}
                    value={newAddress[key]}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        [key]: e.target.value,
                      })
                    }
                    className={inputClassName}
                    autoComplete={getAddressAutoComplete(key)}
                  />
                </label>
              ))}

              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <input
                  type="checkbox"
                  checked={newAddress.isDefault}
                  onChange={(e) =>
                    setNewAddress({
                      ...newAddress,
                      isDefault: e.target.checked,
                    })
                  }
                />
                <span className="text-sm text-gray-700">Đặt làm mặc định</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
                >
                  Thêm địa chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default UserForm;
