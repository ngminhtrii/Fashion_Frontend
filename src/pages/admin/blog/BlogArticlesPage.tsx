import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import toast from "react-hot-toast";
import { FiEdit2, FiTrash2, FiZap } from "react-icons/fi";
import { blogAdminApi } from "../../../repositories/blog.repository";
import type { BlogArticleListItem } from "../../../models/blog.model";

const statusBadge: Record<string, string> = {
  draft: "bg-amber-100 text-amber-800",
  published: "bg-emerald-100 text-emerald-800",
  archived: "bg-stone-200 text-stone-600",
};

const BlogArticlesPage: React.FC = () => {
  const confirm = useConfirm();
  const [items, setItems] = useState<BlogArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const res = await blogAdminApi.listArticles({
        search: search || undefined,
        limit: 50,
      });
      setItems(res.items);
    } catch {
      toast.error("Không tải được danh sách bài viết");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleDelete = async (id: string) => {
    const title = items.find((item) => item.id === id)?.title ?? "này";
    const ok = await confirm({
      title: "Xác nhận xóa",
      message: `Bạn có chắc chắn muốn xóa bài viết "${title}"?`,
      confirmLabel: "Xóa",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await blogAdminApi.remove(id);
      toast.success("Đã xóa");
      void load();
    } catch {
      toast.error("Xóa thất bại");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          {/* <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
            Editorial CMS
          </p> */}
          <h1 className="text-2xl font-semibold text-stone-900 mt-1">
            Tin thời trang & AI
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Tạo bài viết SEO, trend và marketing bằng Gemini.
          </p>
        </div>
        <Link
          to="/admin/blog/new"
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors"
        >
          {" "}
          Bài mới
        </Link>
      </div>

      <div className="mb-6 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm tiêu đề, slug..."
          className="flex-1 rounded-xl border border-stone-200 px-4 py-2 text-sm"
        />
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium hover:bg-stone-50"
        >
          Tìm
        </button>
      </div>

      {loading ? (
        <p className="text-stone-500 text-sm">Đang tải...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center">
          <FiZap className="mx-auto text-3xl text-stone-400 mb-3" />
          <p className="text-stone-600">
            Chưa có bài viết. Tạo bài đầu tiên với AI.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <table className="panel-data-table w-full text-sm">
            <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-4 py-3">Tiêu đề</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">SEO</th>
                <th className="px-4 py-3">SP</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-stone-100 hover:bg-stone-50/80"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-stone-900 line-clamp-1">
                      {row.title}
                    </p>
                    <p className="text-xs text-stone-500">{row.slug}</p>
                    {row.generatedByAI && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-violet-600 mt-1">
                        <FiZap /> AI
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge[row.status]}`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {row.seoScore != null ? `${row.seoScore}/100` : "—"}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {row.productCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/admin/blog/${row.id}`}
                      className="inline-flex p-2 text-stone-600 hover:text-stone-900"
                    >
                      <FiEdit2 />
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleDelete(row.id)}
                      className="inline-flex p-2 text-red-500 hover:text-red-700"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BlogArticlesPage;
