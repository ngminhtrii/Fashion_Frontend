import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  addresses,
});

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
      const formData = new FormData();
      formData.append("avatar", e.target.files[0]);
      await inforApi.updateAvatar(formData);
      const profileRes = await inforApi.getProfile();
      setUser((prev) =>
        prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
      );
      setEditName(profileRes.data.data.name);
    }
  };

  // Xóa avatar
  const handleDeleteAvatar = async () => {
    await inforApi.deleteAvatar();
    const profileRes = await inforApi.getProfile();
    setUser((prev) =>
      prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
    );
    setEditName(profileRes.data.data.name);
  };

  // Cập nhật tên người dùng
  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    await inforApi.updateProfile({ name: editName });
    const profileRes = await inforApi.getProfile();
    setUser((prev) =>
      prev ? mapUser(profileRes.data.data, prev.addresses) : prev,
    );
    setEditName(profileRes.data.data.name);
    setIsEditingName(false);
  };

  const handleUpdateAddress = async (addr: Address) => {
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
  };

  // Thêm địa chỉ mới
  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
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
  };

  // Xóa địa chỉ
  const handleDeleteAddress = async (addressId: string) => {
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
  };

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-center text-sm text-slate-600">
          Đang tải thông tin tài khoản...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Thông tin tài khoản
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Quản lý ảnh đại diện, tên hiển thị và danh sách địa chỉ giao hàng.
        </p>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:w-72">
            <div className="relative group">
              <img
                src={
                  user.avatarUrl ||
                  "https://ui-avatars.com/api/?name=" +
                    encodeURIComponent(user.name)
                }
                alt="Ảnh đại diện người dùng"
                className="h-28 w-28 cursor-pointer rounded-full border border-slate-200 object-cover transition-opacity duration-200 group-hover:opacity-85"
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
                onClick={handleDeleteAvatar}
                className="absolute bottom-0 right-0 cursor-pointer rounded-full bg-rose-500 px-2 py-1 text-xs font-medium text-white shadow-sm transition-colors duration-200 hover:bg-rose-600"
                title="Xóa avatar"
                type="button"
              >
                Xóa
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Nhấn vào ảnh để thay đổi avatar
            </p>
          </div>

          <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            {isEditingName ? (
              <form
                onSubmit={handleUpdateName}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <label className="flex-1">
                  <span className="mb-1 block text-sm font-medium text-slate-700">
                    Tên hiển thị
                  </span>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-blue-500"
                    autoFocus
                    autoComplete="name"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
                  >
                    Lưu tên
                  </button>
                  <button
                    type="button"
                    className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100"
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
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="text-sm text-slate-600">{user.email}</p>
                </div>
                <button
                  type="button"
                  className="cursor-pointer rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-100"
                  onClick={() => setIsEditingName(true)}
                >
                  Chỉnh sửa tên
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold text-slate-900">
            Địa chỉ giao hàng
          </h3>
          <button
            className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
            onClick={() => setIsAddModalOpen(true)}
            type="button"
          >
            Thêm địa chỉ
          </button>
        </div>

        {user.addresses && user.addresses.length > 0 ? (
          <ul className="space-y-3">
            {user.addresses.map((addr) => (
              <li
                key={addr._id}
                className={`rounded-2xl border p-4 transition-colors duration-200 ${
                  addr.isDefault
                    ? "border-emerald-300 bg-emerald-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {addr.fullName} - {addr.phone}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {addr.addressDetail}, {addr.ward}, {addr.district},{" "}
                      {addr.province}
                    </p>
                    {addr.isDefault && (
                      <span className="mt-2 inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                        Mặc định
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      className="cursor-pointer text-sm font-medium text-blue-600 transition-colors duration-200 hover:text-blue-700"
                      onClick={() => {
                        setEditingAddress(addr);
                        setIsModalOpen(true);
                      }}
                      type="button"
                    >
                      Sửa
                    </button>
                    <button
                      className="cursor-pointer text-sm font-medium text-rose-600 transition-colors duration-200 hover:text-rose-700"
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
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Chưa có địa chỉ nào. Hãy thêm địa chỉ để thanh toán nhanh hơn.
          </div>
        )}
      </div>

      {isModalOpen && editingAddress && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Chỉnh sửa địa chỉ"
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:p-6">
            <h3 className="text-lg font-semibold text-slate-900">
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
                  <span className="mb-1 block text-sm font-medium text-slate-700">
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
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-blue-500"
                    autoComplete={getAddressAutoComplete(key)}
                  />
                </label>
              ))}

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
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
                <span className="text-sm text-slate-700">Đặt làm mặc định</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Thêm địa chỉ mới"
        >
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-lg sm:p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Thêm địa chỉ mới
            </h3>
            <form onSubmit={handleAddAddress} className="mt-4 space-y-3">
              {ADDRESS_FIELDS.map(({ key, label }) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">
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
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition-colors duration-200 placeholder:text-slate-400 focus:border-blue-500"
                    autoComplete={getAddressAutoComplete(key)}
                  />
                </label>
              ))}

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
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
                <span className="text-sm text-slate-700">Đặt làm mặc định</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors duration-200 hover:bg-slate-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-700"
                >
                  Thêm địa chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserForm;
