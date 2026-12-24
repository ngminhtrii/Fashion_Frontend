import { useCallback, useEffect, useState } from "react";
import { HiOutlineXMark } from "react-icons/hi2";
import { useConfirm } from "../../../components/Admin/ConfirmDialog";
import { adminCouponService } from "../../../repositories/coupon.repository";
import type { AdminCouponMutationBody } from "../../../models/coupon.model";
import {
  clearZeroForReplacement,
  restoreClearedZero,
} from "../../../utils/number-input";
import CouponImageField from "./CouponImageField";

interface AddDiscountProps {
  handleClose: () => void;
}

const initialForm = {
  code: "",
  description: "",
  type: "percent",
  value: 0,
  maxDiscount: 0,
  minOrderValue: 0,
  startDate: "",
  endDate: "",
  maxUses: 1,
  isPublic: true,
};

type CouponNumberField =
  | "value"
  | "maxDiscount"
  | "minOrderValue"
  | "maxUses";

type FormState = Omit<typeof initialForm, CouponNumberField> &
  Record<CouponNumberField, number | string>;

const fieldClass =
  "block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-none transition-colors focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const AddDiscount: React.FC<AddDiscountProps> = ({ handleClose }) => {
  const [form, setForm] = useState<FormState>(initialForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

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
        [name]: value,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const isCouponNumberField = (name: string): name is CouponNumberField =>
    name === "value" ||
    name === "maxDiscount" ||
    name === "minOrderValue" ||
    name === "maxUses";

  const handleNumberFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.currentTarget;
    if (!isCouponNumberField(name)) return;
    clearZeroForReplacement(e, () => {
      setForm((prev) => ({ ...prev, [name]: "" }));
    });
  };

  const handleNumberBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.currentTarget;
    if (!isCouponNumberField(name)) return;
    restoreClearedZero(e, () => {
      setForm((prev) => ({ ...prev, [name]: 0 }));
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Xác nhận thêm",
      message: `Thêm coupon "${form.code.trim() || "này"}"?`,
      confirmLabel: "Thêm",
    });
    if (!ok) return;
    setLoading(true);
    setError(null);
    const data: AdminCouponMutationBody = {
      code: form.code,
      description: form.description,
      type: form.type,
      value: Number(form.value),
      minOrderValue: Number(form.minOrderValue),
      startDate: form.startDate,
      endDate: form.endDate,
      maxUses: Number(form.maxUses),
      isPublic: form.isPublic,
      image: imageFile,
      ...(form.type === "percent"
        ? { maxDiscount: Number(form.maxDiscount) }
        : {}),
    };
    try {
      await adminCouponService.createCoupon(data);
      onRequestClose();
    } catch {
      setError("Thêm phiếu giảm giá thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onRequestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-discount-title"
        className="flex max-h-[min(92vh,820px)] w-full max-w-lg min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <h2
            id="add-discount-title"
            className="text-sm font-semibold text-slate-800"
          >
            Thêm mã giảm giá
          </h2>
          <button
            type="button"
            onClick={onRequestClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Đóng"
          >
            <HiOutlineXMark className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <form
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5"
          onSubmit={handleSubmit}
        >
          <div className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="add-coupon-code">
                Mã
              </label>
              <input
                id="add-coupon-code"
                type="text"
                name="code"
                value={form.code}
                onChange={handleChange}
                className={`${fieldClass} font-mono`}
                required
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <CouponImageField
              id="add-coupon-image"
              file={imageFile}
              onChange={setImageFile}
            />
            <div>
              <label className={labelClass} htmlFor="add-coupon-desc">
                Mô tả
              </label>
              <textarea
                id="add-coupon-desc"
                name="description"
                value={form.description}
                onChange={handleChange}
                className={`${fieldClass} resize-y`}
                required
                rows={4}
              />
            </div>

            <section className="rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Giá trị
                </h3>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="add-coupon-type">
                    Loại giảm giá
                  </label>
                  <select
                    id="add-coupon-type"
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className={fieldClass}
                  >
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VND)</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="add-coupon-value">
                    Giá trị
                  </label>
                  <input
                    id="add-coupon-value"
                    type="number"
                    name="value"
                    value={form.value}
                    onChange={handleChange}
                    onFocus={handleNumberFocus}
                    onBlur={handleNumberBlur}
                    className={fieldClass}
                    required
                    min={1}
                  />
                </div>
                {form.type === "percent" ? (
                  <div>
                    <label className={labelClass} htmlFor="add-coupon-max">
                      Giảm tối đa (VND)
                    </label>
                    <input
                      id="add-coupon-max"
                      type="number"
                      name="maxDiscount"
                      value={form.maxDiscount}
                      onChange={handleChange}
                      onFocus={handleNumberFocus}
                      onBlur={handleNumberBlur}
                      className={fieldClass}
                      min={0}
                    />
                  </div>
                ) : null}
                <div>
                  <label className={labelClass} htmlFor="add-coupon-min">
                    Đơn tối thiểu (VND)
                  </label>
                  <input
                    id="add-coupon-min"
                    type="number"
                    name="minOrderValue"
                    value={form.minOrderValue}
                    onChange={handleChange}
                    onFocus={handleNumberFocus}
                    onBlur={handleNumberBlur}
                    className={fieldClass}
                    min={0}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="add-coupon-maxuses">
                    Số lượt dùng tối đa
                  </label>
                  <input
                    id="add-coupon-maxuses"
                    type="number"
                    name="maxUses"
                    value={form.maxUses}
                    onChange={handleChange}
                    onFocus={handleNumberFocus}
                    onBlur={handleNumberBlur}
                    className={fieldClass}
                    min={1}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200">
              <div className="border-b border-slate-200 px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-800">
                  Thời hạn
                </h3>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="add-coupon-start">
                    Ngày bắt đầu
                  </label>
                  <input
                    id="add-coupon-start"
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    className={fieldClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="add-coupon-end">
                    Ngày kết thúc
                  </label>
                  <input
                    id="add-coupon-end"
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    className={fieldClass}
                    required
                  />
                </div>
              </div>
            </section>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                id="add-coupon-public"
                type="checkbox"
                name="isPublic"
                checked={form.isPublic}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-slate-900"
              />
              Công khai
            </label>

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
              onClick={onRequestClose}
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
              {loading ? "Đang lưu..." : "Thêm mã giảm giá"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDiscount;
