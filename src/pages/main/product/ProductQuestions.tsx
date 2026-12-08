import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaRegCommentDots } from "react-icons/fa";
import { useAuth } from "../../../hooks/useAuth";
import { productQuestionApi } from "../../../repositories/product-question.repository";
import type { ProductQuestionPublic } from "../../../models/product-question.model";

const CONTENT_MIN = 10;
const CONTENT_MAX = 500;

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN");
};

interface ProductQuestionsProps {
  productId: string;
}

const ProductQuestions = ({ productId }: ProductQuestionsProps) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<ProductQuestionPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const res = await productQuestionApi.listAnswered(productId, {
          page: 1,
          limit: 20,
        });
        if (!cancelled) setQuestions(res.data.data || []);
      } catch {
        if (!cancelled) setQuestions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    if (productId) load();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để đặt câu hỏi");
      navigate("/login");
      return;
    }
    const trimmed = content.trim();
    if (trimmed.length < CONTENT_MIN) {
      toast.error(`Câu hỏi cần ít nhất ${CONTENT_MIN} ký tự`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await productQuestionApi.create(productId, trimmed);
      setContent("");
      toast.success(res.data.message || "Đã gửi câu hỏi");
    } catch {
      // axios interceptor already shows the error
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <form onSubmit={handleSubmit} className="px-6 py-5 border-b border-gray-100">
        <label htmlFor="product-question" className="block text-sm font-medium text-gray-700">
          Đặt câu hỏi về sản phẩm
        </label>
        <textarea
          id="product-question"
          value={content}
          maxLength={CONTENT_MAX}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Ví dụ: Form áo này có rộng không, chất vải có co sau khi giặt?"
          className="mt-2 w-full min-h-28 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-500">
            {content.trim().length}/{CONTENT_MAX}
          </span>
          {isAuthenticated ? (
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Đang gửi..." : "Gửi câu hỏi"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Đăng nhập để hỏi
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="px-6 py-8 text-center text-gray-500">Đang tải câu hỏi...</p>
      ) : questions.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <FaRegCommentDots className="mx-auto mb-3 text-3xl text-gray-300" />
          <p className="font-medium text-gray-700">Chưa có câu hỏi nào được trả lời</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {questions.map((question) => (
            <article key={question.id} className="px-6 py-5">
              <p className="text-sm text-gray-500">
                {question.askedByName} · {formatDate(question.createdAt)}
              </p>
              <p className="mt-1 font-medium text-gray-900">{question.content}</p>
              <div className="mt-3 rounded-xl bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Cửa hàng · {formatDate(question.answeredAt)}
                </p>
                <p className="mt-1 text-sm text-gray-800 whitespace-pre-wrap">
                  {question.answer}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductQuestions;
