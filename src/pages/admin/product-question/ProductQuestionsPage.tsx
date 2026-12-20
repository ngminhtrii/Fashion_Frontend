import { useEffect, useState, type FormEvent } from "react";
import { HiOutlineInbox, HiOutlineXMark } from "react-icons/hi2";
import { IoIosSearch } from "react-icons/io";
import { toast } from "react-hot-toast";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import AdminPagination from "../../../components/admin/AdminPagination";
import AdminRowActionMenu from "../../../components/Admin/AdminRowActionMenu";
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
  const [isSearchVisible, setIsSearchVisible] = useState(false);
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

  const unhideQuestion = async (item: ProductQuestionAdmin) => {
    const ok = await confirm({
      title: "Xác nhận hiện lại",
      message: "Hiện lại câu hỏi này trên trang sản phẩm?",
      confirmLabel: "Hiện lại",
    });
    if (!ok) return;
    setSaving(true);
    try {
      const res = await productQuestionApi.unhide(item.id);
      toast.success(res.data.message || "Đã hiện lại câu hỏi");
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
      title: answering.status === "answered"
        ? "Xác nhận cập nhật"
        : "Xác nhận trả lời",
      message: answering.status === "answered"
        ? "Cập nhật câu trả lời này?"
        : "Gửi câu trả lời này?",
      confirmLabel: answering.status === "answered" ? "Cập nhật" : "Gửi",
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
    <div className="min-h-0 w-full min-w-0 max-w-full bg-slate-50/80 font-sans">
      <div className="w-full min-w-0 px-0 py-2 sm:py-4">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Hỏi đáp sản phẩm
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end lg:max-w-2xl lg:shrink-0">
            {!isSearchVisible ? (
              <button
                type="button"
                onClick={() => setIsSearchVisible(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50"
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
                  placeholder="Tìm theo câu hỏi hoặc sản phẩm..."
                  autoFocus
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </form>
            )}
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
                <th className="min-w-[180px] px-3 py-3 sm:px-4">Sản phẩm</th>
                <th className="min-w-[280px] px-3 py-3 sm:px-4">Câu hỏi</th>
                <th className="w-40 px-3 py-3 sm:px-4">Trạng thái</th>
                <th className="w-32 px-3 py-3 text-center sm:px-4">Thao tác</th>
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
                  <td colSpan={4} className="px-4 py-14 sm:px-6">
                    <div className="mx-auto flex max-w-md flex-col items-center text-center">
                      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                        <HiOutlineInbox className="h-6 w-6" aria-hidden />
                      </span>
                      <p className="text-sm font-medium text-slate-900">
                        {search
                          ? "Không tìm thấy câu hỏi"
                          : "Không có câu hỏi"}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {search
                          ? "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                          : "Danh sách câu hỏi sẽ được cập nhật khi khách gửi câu hỏi mới."}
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
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-100 align-top transition-colors hover:bg-slate-50/90"
                  >
                    <td className="px-3 py-3 align-top sm:px-4">
                      <p className="font-medium text-slate-900">{item.productName}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.askedByName} · {formatDate(item.createdAt)}
                      </p>
                    </td>
                    <td className="max-w-md px-3 py-3 align-top sm:px-4">
                      <p className="leading-relaxed text-slate-800">{item.content}</p>
                      {item.answer ? (
                        <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2">
                          <p className="text-xs font-medium text-slate-500">Câu trả lời</p>
                          <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                            {item.answer}
                          </p>
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 align-top sm:px-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.status === "answered"
                            ? "bg-emerald-50 text-emerald-700"
                            : item.status === "hidden"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {statusLabel[item.status]}
                      </span>
                    </td>
                    <td
                      className="px-3 py-3 align-top sm:px-4"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="flex justify-center">
                        <AdminRowActionMenu
                          items={
                            item.status === "hidden"
                              ? [
                                  {
                                    label: "Hiện lại",
                                    tone: "success",
                                    disabled: saving,
                                    onClick: () => unhideQuestion(item),
                                  },
                                ]
                              : [
                                  item.status === "answered"
                                    ? {
                                        label: "Chỉnh sửa câu trả lời",
                                        tone: "primary",
                                        onClick: () => {
                                          setAnswering(item);
                                          setAnswer(item.answer || "");
                                        },
                                      }
                                    : {
                                        label: "Trả lời",
                                        tone: "primary",
                                        onClick: () => {
                                          setAnswering(item);
                                          setAnswer("");
                                        },
                                      },
                                  {
                                    label: "Ẩn",
                                    tone: "danger",
                                    onClick: () => hideQuestion(item),
                                  },
                                ]
                          }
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

      {answering ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAnswering(null);
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-question-answer-title"
            onSubmit={submitAnswer}
            className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
          >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
              <h2
                id="product-question-answer-title"
                className="text-sm font-semibold text-slate-800"
              >
                {answering.status === "answered"
                  ? "Chỉnh sửa câu trả lời"
                  : "Trả lời câu hỏi"}
              </h2>
              <button
                type="button"
                onClick={() => setAnswering(null)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                aria-label="Đóng"
              >
                <HiOutlineXMark className="h-5 w-5" aria-hidden />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Câu hỏi
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">
                  {answering.content}
                </p>
              </div>
              <div className="mt-4">
                <label
                  htmlFor="product-question-answer"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Câu trả lời
                </label>
                <textarea
                  id="product-question-answer"
                  value={answer}
                  maxLength={ANSWER_MAX}
                  onChange={(event) => setAnswer(event.target.value)}
                  className="block min-h-32 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  placeholder="Câu trả lời của cửa hàng"
                  autoFocus
                />
                <p className="mt-1.5 text-right text-xs text-slate-400">
                  {answer.length}/{ANSWER_MAX}
                </p>
              </div>
            </div>

            <footer className="flex shrink-0 justify-end gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setAnswering(null)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Đang lưu..."
                  : answering.status === "answered"
                    ? "Cập nhật"
                    : "Gửi câu trả lời"}
              </button>
            </footer>
          </form>
        </div>
      ) : null}
    </div>
  );
};

export default ProductQuestionsPage;
