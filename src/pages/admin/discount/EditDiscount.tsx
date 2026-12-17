import { useCallback, useEffect, useId, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { adminCouponService } from "../../../repositories/coupon.repository";
import type { AdminCouponMutationBody } from "../../../models/coupon.model";
import type { Discount } from "../../../models/discount.model";

interface EditDiscountProps {
  discount: Discount;
  handleClose: () => void;
}

const fieldClass =
  "mt-1.5 block w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 motion-reduce:transition-none focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15";

const inputClass = `${fieldClass} cursor-text`;

const sectionTitleClass =
  "text-xs font-semibold uppercase tracking-wide text-slate-500";

function discountToForm(d: Discount) {
  return {
    code: d.code,
    description: d.description,
    type: d.type,
    value: d.value,
    maxDiscount: d.maxDiscount ?? 0,
    minOrderValue: d.minOrderValue,
    startDate: d.startDate,
    endDate: d.endDate,
    maxUses: d.maxUses,
    isPublic: d.isPublic,
  };
}

type FormState = ReturnType<typeof discountToForm>;

const EditDiscount: React.FC<EditDiscountProps> = ({
  discount,
  handleClose,
}) => {
  const titleId = useId();
  const descId = useId();
  const [form, setForm] = useState<FormState>(() => discountToForm(discount));
  const [loading, setLoading] = useState(false);
  const confirm = useConfirm();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(discountToForm(discount));
    setError(null);
  }, [discount]);

  const onRequestClose = useCallback(() => {
    handleClose();
  }, [handleClose]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onRequestClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onRequestClose]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (
      name === "value" ||
      name === "maxDiscount" ||
      name === "minOrderValue" ||
      name === "maxUses"
    ) {
      setForm((prev) => ({
        ...prev,
        [name]: Number(value),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận cập nhật",
      message: `Lưu thay đổi coupon "${form.code.trim() || discount.code}"?`,
      confirmLabel: "Lưu",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    const data: AdminCouponMutationBody = {
      code: form.code,
      description: form.description,
      type: form.type,
      value: form.value,
      minOrderValue: form.minOrderValue,
      startDate: form.startDate,
      endDate: form.endDate,
      maxUses: form.maxUses,
      isPublic: form.isPublic,
      ...(form.type === "percent" ? { maxDiscount: form.maxDiscount } : {}),
    };
    try {
      await adminCouponService.updateCoupon(discount.id, data);
      onRequestClose();
    } catch {
      setError("Cập nhật coupon thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] motion-reduce:backdrop-blur-none"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onRequestClose();
      }}
    >
      <div
        className="relative flex max-h-[min(90vh,720px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl ring-1 ring-slate-900/5 motion-reduce:shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <header className="shrink-0 border-b border-slate-100 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-3 pr-14">
            <div>
              <h2
                id={titleId}
                className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl"
              >
                Sửa coupon
              </h2>
              <p id={descId} className="mt-1 text-sm text-slate-600">
                Cập nhật mã{" "}
                <span className="font-mono font-medium text-slate-800">
                  {discount.code}
                </span>
                . Đã dùng{" "}
                <span className="tabular-nums font-medium text-slate-800">
                  {discount.currentUses}
                </span>
                /{discount.maxUses} lượt. Các trường có dấu * là bắt buộc.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRequestClose}
            className="absolute right-4 top-4 cursor-pointer rounded-lg p-2 text-slate-500 transition-colors duration-200 motion-reduce:transition-none hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
            aria-label="Đóng"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            <div className="space-y-6">
              <section
                aria-labelledby="edit-section-basic"
                className="space-y-4"
              >
                <h3 id="edit-section-basic" className={sectionTitleClass}>
                  Thông tin cơ bản
                </h3>
                <div>
                  <label
                    htmlFor="edit-coupon-code"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Mã coupon <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="edit-coupon-code"
                    type="text"
                    name="code"
                    value={form.code}
                    onChange={handleChange}
                    placeholder="VD: SUMMER2026"
                    className={`${inputClass} font-mono`}
                    required
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Khách hàng nhập mã này khi thanh toán.
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="edit-coupon-desc"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Mô tả <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="edit-coupon-desc"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Mô tả ngắn cho admin / khách (nếu hiển thị)"
                    className={`${inputClass} resize-y min-h-[88px]`}
                    required
                    rows={3}
                  />
                </div>
              </section>

              <section
                aria-labelledby="edit-section-value"
                className="space-y-4 border-t border-slate-100 pt-6"
              >
                <h3 id="edit-section-value" className={sectionTitleClass}>
                  Loại &amp; giá trị
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="edit-coupon-type"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Loại giảm giá
                    </label>
                    <select
                      id="edit-coupon-type"
                      name="type"
                      value={form.type}
                      onChange={handleChange}
                      className={fieldClass}
                    >
                      <option value="percent">Phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định (VND)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="edit-coupon-value"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Giá trị <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="edit-coupon-value"
                      type="number"
                      name="value"
                      value={form.value}
                      onChange={handleChange}
                      placeholder={
                        form.type === "percent" ? "VD: 15" : "VD: 50000"
                      }
                      className={inputClass}
                      required
                      min={1}
                    />
                  </div>
                </div>
                {form.type === "percent" && (
                  <div>
                    <label
                      htmlFor="edit-coupon-max"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Giảm tối đa (VND)
                    </label>
                    <input
                      id="edit-coupon-max"
                      type="number"
                      name="maxDiscount"
                      value={form.maxDiscount}
                      onChange={handleChange}
                      placeholder="Trần số tiền được giảm"
                      className={inputClass}
                      min={0}
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Giới hạn tổng tiền giảm khi áp dụng theo %.
                    </p>
                  </div>
                )}
                <div>
                  <label
                    htmlFor="edit-coupon-min"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Đơn tối thiểu (VND)
                  </label>
                  <input
                    id="edit-coupon-min"
                    type="number"
                    name="minOrderValue"
                    value={form.minOrderValue}
                    onChange={handleChange}
                    placeholder="0 = không yêu cầu"
                    className={inputClass}
                    min={0}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-coupon-maxuses"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Số lượt dùng tối đa
                  </label>
                  <input
                    id="edit-coupon-maxuses"
                    type="number"
                    name="maxUses"
                    value={form.maxUses}
                    onChange={handleChange}
                    placeholder="Tổng số lần mã có thể được áp dụng"
                    className={inputClass}
                    min={1}
                  />
                </div>
              </section>

              <section
                aria-labelledby="edit-section-schedule"
                className="space-y-4 border-t border-slate-100 pt-6"
              >
                <h3 id="edit-section-schedule" className={sectionTitleClass}>
                  Thời hạn
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="edit-coupon-start"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Ngày bắt đầu <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="edit-coupon-start"
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="edit-coupon-end"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Ngày kết thúc <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="edit-coupon-end"
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
              </section>

              <section
                aria-labelledby="edit-section-visibility"
                className="border-t border-slate-100 pt-6"
              >
                <h3 id="edit-section-visibility" className="sr-only">
                  Hiển thị
                </h3>
                <div className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-colors duration-200 motion-reduce:transition-none hover:border-slate-300 hover:bg-slate-50">
                  <input
                    id="edit-coupon-public"
                    type="checkbox"
                    name="isPublic"
                    checked={form.isPublic}
                    onChange={handleChange}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-slate-900 focus:ring-slate-900/25"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="edit-coupon-public"
                      className="cursor-pointer text-sm font-medium text-slate-800"
                    >
                      Công khai
                    </label>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      Bật nếu mã có thể hiển thị cho khách (ví dụ trang mã giảm
                      giá).
                    </p>
                  </div>
                </div>
              </section>

              {error && (
                <div
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  role="alert"
                >
                  {error}
                </div>
              )}
            </div>
          </div>

          <footer className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onRequestClose}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors duration-200 motion-reduce:transition-none hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="cursor-pointer rounded-xl border border-slate-800/80 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 motion-reduce:transition-none hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Đang lưu…" : "Lưu thay đổi"}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default EditDiscount;
