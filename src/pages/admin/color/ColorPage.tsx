import React, { useState, useEffect, useMemo } from "react";
import { HiOutlineInbox, HiOutlineXMark } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { colorApi } from "../../../repositories/color.repository";
import AddColor from "./AddColor";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { useAdminPagination } from "../../../hooks/useAdminPagination";

interface Color {
  id: string;
  name: string;
  code: string | null;
  colors: string[];
  type: "solid" | "half";
  deletedAt: string | null;
  deletedBy: string | { id: string; name?: string } | null;
  createdAt: string;
  updatedAt: string;
}

type ColorApiItem = {
  id?: string;
  name?: string;
  code?: string | null;
  colors?: string[];
  type?: "solid" | "half";
  deletedAt?: string | null;
  deletedBy?: string | { id: string; name?: string } | null;
  createdAt?: string;
  updatedAt?: string;
};

const normalizeColor = (c: ColorApiItem): Color => {
  const id = c.id ?? "";
  return {
    id,
    name: c.name || "",
    code: c.code ?? null,
    colors: Array.isArray(c.colors) ? c.colors : [],
    type: c.type === "half" ? "half" : "solid",
    deletedAt: c.deletedAt || null,
    deletedBy: c.deletedBy ?? null,
    createdAt: c.createdAt || "",
    updatedAt: c.updatedAt || "",
  };
};

const EditColorModal: React.FC<{
  color: Color;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ color, onClose, onSuccess }) => {
  const [name, setName] = useState(color.name);
  const [type, setType] = useState<"solid" | "half">(color.type);
  const [code, setCode] = useState(color.code || "");
  const [color1, setColor1] = useState(color.colors[0] || "");
  const [color2, setColor2] = useState(color.colors[1] || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi màu "${name.trim() || color.name}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    try {
      if (type === "solid") {
        await colorApi.update(color.id, { name, code, type });
      } else {
        await colorApi.update(color.id, {
          name,
          colors: [color1, color2],
          type,
        });
      }
      onSuccess();
      onClose();
    } catch {
      setError("Cập nhật màu thất bại!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-color-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h2
              id="edit-color-title"
              className="text-sm font-semibold text-slate-800"
            >
              Cập nhật màu
            </h2>
            <p className="mt-0.5 truncate text-sm text-slate-500">{color.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Đóng"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden />
          </button>
        </header>
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
        >
          <div className="space-y-5">
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-700"
                htmlFor="edit-color-name"
              >
                Tên màu
              </label>
              <input
                id="edit-color-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                required
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-700"
                htmlFor="edit-color-type"
              >
                Loại màu
              </label>
              <select
                id="edit-color-type"
                value={type}
                onChange={(e) => setType(e.target.value as "solid" | "half")}
                className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                <option value="solid">Solid</option>
                <option value="half">Half</option>
              </select>
            </div>
            {type === "solid" ? (
              <div>
                <label
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                  htmlFor="edit-color-code"
                >
                  Mã màu
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="edit-color-code"
                    type="color"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                    required
                  />
                  <span className="text-sm text-slate-600">{code}</span>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                    htmlFor="edit-color-1"
                  >
                    Màu 1
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="edit-color-1"
                      type="color"
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                      required
                    />
                    <span className="text-sm text-slate-600">{color1}</span>
                  </div>
                </div>
                <div>
                  <label
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                    htmlFor="edit-color-2"
                  >
                    Màu 2
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="edit-color-2"
                      type="color"
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="h-9 w-12 cursor-pointer rounded-md border border-slate-200 bg-white p-1"
                      required
                    />
                    <span className="text-sm text-slate-600">{color2}</span>
                  </div>
                </div>
              </div>
            )}
            {error ? (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {error}
              </p>
            ) : null}
          </div>
          <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md border border-slate-900 bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ColorPage: React.FC = () => {
  const confirm = useConfirm();
  const [isSearchVisible, setIsSearchVisible] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [colors, setColors] = useState<Color[]>([]);
  const [deletedColors, setDeletedColors] = useState<Color[]>([]);
  const [showAddColor, setShowAddColor] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [showEditColor, setShowEditColor] = useState<Color | null>(null);

  const fetchColors = async () => {
    try {
      const res = await colorApi.getAll();
      setColors(
        Array.isArray(res.data.data)
          ? res.data.data.map((item: ColorApiItem) => normalizeColor(item))
          : [],
      );
    } catch {
      setColors([]);
    }
  };

  const fetchDeletedColors = async () => {
    try {
      const res = await colorApi.getDeleted();
      setDeletedColors(
        Array.isArray(res.data.data)
          ? res.data.data.map((item: ColorApiItem) => normalizeColor(item))
          : [],
      );
    } catch {
      setDeletedColors([]);
    }
  };

  useEffect(() => {
    if (showDeleted) {
      fetchDeletedColors();
    } else {
      fetchColors();
    }
  }, [showDeleted]);

  const handleBack = () => {
    setIsSearchVisible(false);
    setSearchQuery("");
  };

  const sourceList = showDeleted ? deletedColors : colors;

  const filteredColors = useMemo(
    () =>
      sourceList.filter((color) =>
        color.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [sourceList, searchQuery],
  );

  const isListEmpty = sourceList.length === 0;
  const isFilterEmpty =
    filteredColors.length === 0 && sourceList.length > 0 && searchQuery.trim();

  const { page, setPage, totalPages, pagedItems } =
    useAdminPagination(filteredColors);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const toggleSearchVisibility = () => {
    setIsSearchVisible(true);
  };

  const handleDeleteColor = async (id: string) => {
    const name = sourceList.find((item) => item.id === id)?.name ?? "này";
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa màu "${name}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await colorApi.delete(id);
      if (showDeleted) {
        fetchDeletedColors();
      } else {
        fetchColors();
      }
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  const handleRestoreColor = async (id: string) => {
    try {
      await colorApi.restore(id);
      fetchDeletedColors();
      fetchColors();
    } catch {
      // Xử lý lỗi nếu cần
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Danh sách màu sắc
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
                  placeholder="Tìm theo tên..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors duration-200 focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            )}
            {!showDeleted && (
              <button
                type="button"
                onClick={() => setShowAddColor(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 hover:border-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 active:bg-slate-950 sm:ml-0"
              >
                Thêm màu
              </button>
            )}
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-1 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setShowDeleted(false)}
            className={`cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors duration-200 border-b-2 -mb-px ${
              !showDeleted
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đang hoạt động
          </button>
          <button
            type="button"
            onClick={() => setShowDeleted(true)}
            className={`cursor-pointer px-4 py-2.5 text-sm font-medium transition-colors duration-200 border-b-2 -mb-px ${
              showDeleted
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
            }`}
          >
            Đã xóa
          </button>
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
          <table className="panel-data-table min-w-full text-[13px] text-slate-800">
            <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="w-20 whitespace-nowrap px-3 py-3 sm:px-4">ID</th>
                <th className="min-w-[140px] px-3 py-3 sm:px-4">Tên màu</th>
                <th className="w-28 px-3 py-3 text-center sm:px-4">Mẫu màu</th>
                <th className="w-24 px-3 py-3 sm:px-4">Loại</th>
                <th className="w-36 px-3 py-3 text-center sm:px-4">
                  Trạng thái
                </th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((color) => (
                <tr
                  key={color.id}
                  className="transition-colors duration-150 hover:bg-slate-50/90"
                >
                  <td className="px-3 py-3 font-mono text-xs tabular-nums text-slate-500 sm:px-4">
                    <span
                      className="block max-w-[4.5rem] truncate"
                      title={color.id}
                    >
                      {color.id}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm font-medium text-slate-900 sm:px-4">
                    {color.name}
                  </td>
                  <td className="px-3 py-3 text-center sm:px-4">
                    {color.type === "solid" ? (
                      <div
                        className="mx-auto h-10 w-10 rounded-full border border-slate-200 shadow-inner"
                        style={{ backgroundColor: color.code || "#FFFFFF" }}
                        title={color.code || undefined}
                      />
                    ) : (
                      <div
                        className="relative mx-auto h-10 w-10 flex-shrink-0 overflow-hidden rounded-full border border-slate-200 shadow-inner"
                        style={{ minWidth: 40, minHeight: 40 }}
                      >
                        <div
                          style={{
                            backgroundColor: color.colors[0] || "#fff",
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            left: 0,
                            top: 0,
                            clipPath: "inset(0 50% 0 0)",
                          }}
                        />
                        <div
                          style={{
                            backgroundColor: color.colors[1] || "#fff",
                            width: "100%",
                            height: "100%",
                            position: "absolute",
                            right: 0,
                            top: 0,
                            clipPath: "inset(0 0 0 50%)",
                          }}
                        />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 text-slate-700 sm:px-4">
                    {color.type === "solid" ? "Solid" : "Half"}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-700 sm:px-4">
                    {color.deletedAt ? "Đã xóa" : "Hoạt động"}
                  </td>
                  <td
                    className="px-3 py-3 sm:px-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-center">
                      <AdminRowActionMenu
                        items={
                          !showDeleted
                            ? [
                                {
                                  label: "Cập nhật",
                                  onClick: () => setShowEditColor(color),
                                },
                                {
                                  label: "Xóa",
                                  tone: "danger",
                                  onClick: () => handleDeleteColor(color.id),
                                },
                              ]
                            : [
                                {
                                  label: "Khôi phục",
                                  tone: "success",
                                  onClick: () => handleRestoreColor(color.id),
                                },
                              ]
                        }
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {filteredColors.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      {isFilterEmpty ? (
                        <>
                          <p className="text-sm font-medium text-slate-900">
                            Không tìm thấy màu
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
                            {showDeleted
                              ? "Chưa có màu đã xóa"
                              : "Chưa có màu nào"}
                          </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {showDeleted
                              ? "Các mục đã xóa sẽ hiển thị tại đây."
                              : "Thêm màu đầu tiên để dùng trong sản phẩm."}
                          </p>
                          {!showDeleted && (
                            <button
                              type="button"
                              onClick={() => setShowAddColor(true)}
                              className="mt-4 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                            >
                              Thêm màu
                            </button>
                          )}
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
          <AdminPagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {showAddColor && (
        <AddColor
          handleClose={() => setShowAddColor(false)}
          onSuccess={fetchColors}
        />
      )}
      {showEditColor && (
        <EditColorModal
          key={showEditColor.id}
          color={showEditColor}
          onClose={() => setShowEditColor(null)}
          onSuccess={fetchColors}
        />
      )}
    </div>
  );
};

export default ColorPage;
