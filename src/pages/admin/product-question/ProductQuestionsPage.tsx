import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-hot-toast";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import AdminPagination from "../../../components/admin/AdminPagination";
import { productQuestionApi } from "../../../repositories/product-question.repository";
import type {
  ProductQuestionAdmin,
  ProductQuestionStatus,
} from "../../../models/product-question.model";

const ANSWER_MIN = 2;
const ANSWER_MAX = 1000;

const STATUS_OPTIONS: { id: ProductQuestionStatus | "all"; label: string }[] = [
  { id: "pending", label: "Chưa trả lời" },
  { id: "answered", label: "Đã trả lời" },
  { id: "hidden", label: "Đã ẩn" },
  { id: "all", label: "Tất cả" },
];

const statusLabel: Record<ProductQuestionStatus, string> = {
  pending: "Chưa trả lời",
  answered: "Đã trả lời",
  hidden: "Đã ẩn",
};

const formatDate = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("vi-VN");
};

const ProductQuestionsPage = () => {
  const confirm = useConfirm();
  const [status, setStatus] = useState<ProductQuestionStatus | "all">("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [items, setItems] = useState<ProductQuestionAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [answering, setAnswering] = useState<ProductQuestionAdmin | null>(null);
  const [answer, setAnswer] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await productQuestionApi.listAdmin({
          status,
          search: search || undefined,
          page,
          limit: 10,
        });
        if (cancelled) return;
        setItems(res.data.data || []);
        setTotalPages(Math.max(1, res.data.pagination?.totalPages || 1));
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [status, search, page, reloadKey]);

  const hideQuestion = async (item: ProductQuestionAdmin) => {
    const ok = await confirm({
      title: "Xác nhận ẩn",
      message: "Ẩn câu hỏi này khỏi trang sản phẩm?",
      confirmLabel: "Ẩn",
      tone: "danger",
    });
    if (!ok) return;
    setSaving(true);
    try {
      const res = await productQuestionApi.hide(item.id);
      toast.success(res.data.message || "Đã ẩn câu hỏi");
      setReloadKey((key) => key + 1);
    } catch {
      // interceptor shows the error
    } finally {
      setSaving(false);
    }
  };

  const submitAnswer = async (event: FormEvent) => {
    event.preventDefault();
    if (!answering) return;
    if (answer.trim().length < ANSWER_MIN) {
      toast.error(`Câu trả lời cần ít nhất ${ANSWER_MIN} ký tự`);
      return;
    }
    const ok = await confirm({
      title: "Xác nhận trả lời",
      message: "Gửi câu trả lời này?",
      confirmLabel: "Gửi",
    });
    if (!ok) return;
    setSaving(true);
    try {
      const res = await productQuestionApi.answer(answering.id, answer.trim());
      toast.success(res.data.message || "Đã trả lời");
      setAnswering(null);
      setAnswer("");
      setReloadKey((key) => key + 1);
    } catch {
      // interceptor shows the error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hỏi đáp sản phẩm</h1>
          <p className="mt-1 text-sm text-slate-500">
            Chỉ câu đã trả lời mới hiện trên trang sản phẩm
          </p>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearch(searchInput.trim());
          }}
        >
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Tìm theo câu hỏi hoặc sản phẩm"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm md:w-72"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Tìm
          </button>
        </form>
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
            className={`rounded-full px-3 py-1.5 text-sm ${
              status === option.id
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Sản phẩm</th>
                <th className="px-4 py-3 font-medium">Câu hỏi</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Đang tải...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Không có câu hỏi
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{item.productName}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.askedByName} · {formatDate(item.createdAt)}
                      </p>
                    </td>
                    <td className="max-w-md px-4 py-3">
                      <p className="text-slate-800">{item.content}</p>
                      {item.answer ? (
                        <p className="mt-2 whitespace-pre-wrap text-slate-500">
                          {item.answer}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{statusLabel[item.status]}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-2">
                        {item.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setAnswering(item);
                              setAnswer("");
                            }}
                            className="text-sm font-medium text-slate-900 underline"
                          >
                            Trả lời
                          </button>
                        ) : null}
                        {item.status !== "hidden" ? (
                          <button
                            type="button"
                            onClick={() => hideQuestion(item)}
                            className="text-sm text-red-600"
                          >
                            Ẩn
                          </button>
                        ) : null}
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

      {answering ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={submitAnswer}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">Trả lời câu hỏi</h2>
            <p className="mt-2 text-sm text-slate-600">{answering.content}</p>
            <textarea
              value={answer}
              maxLength={ANSWER_MAX}
              onChange={(event) => setAnswer(event.target.value)}
              className="mt-4 min-h-32 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              placeholder="Câu trả lời của cửa hàng"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAnswering(null)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "Gửi câu trả lời"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
};

export default ProductQuestionsPage;
