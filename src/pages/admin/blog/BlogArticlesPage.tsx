import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { HiOutlineInbox } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { FiZap } from "react-icons/fi";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
import AdminPagination from "../../../components/Admin/AdminPagination";
import { blogAdminApi } from "../../../repositories/blog.repository";
import type {
  ArticleStatus,
  BlogArticleListItem,
} from "../../../models/blog.model";

const STATUS_OPTIONS: { id: ArticleStatus | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "draft", label: "Bản nháp" },
  { id: "published", label: "Đã xuất bản" },
  { id: "archived", label: "Lưu trữ" },
];

const statusLabel: Record<ArticleStatus, string> = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  archived: "Lưu trữ",
};

const statusClass: Record<ArticleStatus, string> = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  archived: "bg-slate-100 text-slate-600",
};

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN");
};

const BlogArticlesPage: React.FC = () => {
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [items, setItems] = useState<BlogArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [status, setStatus] = useState<ArticleStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await blogAdminApi.listArticles({
        search: search || undefined,
        status: status === "all" ? undefined : status,
        page,
        limit: 10,
      });
      setItems(res.items);
      setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
    } catch {
      toast.error("Không tải được danh sách bài viết");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async (item: BlogArticleListItem) => {
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Xóa bài viết "${item.title}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await blogAdminApi.remove(item.id);
      toast.success("Đã xóa bài viết");
      void load();
    } catch {
      toast.error("Xóa thất bại");
    }
  };

  return (
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Tin thời trang & AI
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            {!isSearchVisible ? (
              <button
                type="button"
                onClick={() => setIsSearchVisible(true)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <IoIosSearch className="text-lg text-slate-500" aria-hidden />
                Tìm kiếm
              </button>
            ) : (
              <form
                className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-md"
                onSubmit={(event) => {
                  event.preventDefault();
                  setPage(1);
                  setSearch(searchInput.trim());
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchVisible(false);
                    setSearchInput("");
                    setSearch("");
                    setPage(1);
                  }}
                  className="shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200/80 hover:text-slate-800"
                  aria-label="Đóng tìm kiếm"
                >
                  <IoIosSearch className="text-xl" aria-hidden />
                </button>
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Tìm tiêu đề, slug..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </form>
            )}
            <Link
              to="/admin/blog/new"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:border-slate-700 hover:bg-slate-800"
            >
              Bài mới
            </Link>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setStatus(option.id);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                status === option.id
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="panel-data-table min-w-full text-[13px] text-slate-800">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="min-w-[280px] px-3 py-3 sm:px-4">Tiêu đề</th>
                  <th className="w-36 px-3 py-3 sm:px-4">Trạng thái</th>
                  <th className="w-24 px-3 py-3 text-center sm:px-4">Sản phẩm</th>
                  <th className="w-28 px-3 py-3 sm:px-4">Cập nhật</th>
                  <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Đang tải...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-14 sm:px-6">
                      <div className="mx-auto flex max-w-md flex-col items-center text-center">
                        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                          {search ? (
                            <HiOutlineInbox className="h-6 w-6" aria-hidden />
                          ) : (
                            <FiZap className="h-6 w-6" aria-hidden />
                          )}
                        </span>
                        <p className="text-sm font-medium text-slate-900">
                          {search ? "Không tìm thấy bài viết" : "Chưa có bài viết"}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {search
                            ? "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                            : "Tạo bài viết đầu tiên bằng trình tạo nội dung AI."}
                        </p>
                        {search ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchInput("");
                              setSearch("");
                              setPage(1);
                            }}
                            className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Xóa tìm kiếm
                          </button>
                        ) : (
                          <Link
                            to="/admin/blog/new"
                            className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                          >
                            Tạo bài viết
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((row) => (
                    <tr
                      key={row.id}
                      className="border-t border-slate-100 align-top transition-colors hover:bg-slate-50/90"
                    >
                      <td className="px-3 py-3 align-top sm:px-4">
                        <div className="flex items-start gap-3">
                          {row.coverImageUrl ? (
                            <img
                              src={row.coverImageUrl}
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                              <FiZap aria-hidden />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-medium text-slate-900">
                              {row.title}
                            </p>
                            <p className="mt-0.5 max-w-md truncate text-xs text-slate-500">
                              {row.slug}
                            </p>
                            {row.generatedByAI ? (
                              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-medium text-violet-700">
                                <FiZap className="h-3 w-3" aria-hidden />
                                AI
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 align-top sm:px-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusClass[row.status]}`}>
                          {statusLabel[row.status]}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center align-top tabular-nums text-slate-700 sm:px-4">
                        {row.productCount}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 align-top text-slate-600 sm:px-4">
                        {formatDate(row.updatedAt)}
                      </td>
                      <td
                        className="px-3 py-3 align-top sm:px-4"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <div className="flex justify-center">
                          <AdminRowActionMenu
                            items={[
                              {
                                label: "Cập nhật",
                                tone: "primary",
                                onClick: () => navigate(`/admin/blog/${row.id}`),
                              },
                              {
                                label: "Xóa",
                                tone: "danger",
                                onClick: () => void handleDelete(row),
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default BlogArticlesPage;
