import { FiBookmark, FiCalendar, FiCheck, FiPercent, FiTag } from "react-icons/fi";
import type { Coupon } from "../../../models/coupon.model";

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const formatCurrency = (amount: number) =>
  `${Number(amount).toLocaleString("vi-VN")}₫`;

const formatDiscount = (coupon: Coupon) =>
  coupon.type === "percent"
    ? `${coupon.value}%`
    : formatCurrency(coupon.value);

type CouponTicketCardProps = {
  coupon: Coupon;
  variant?: "full" | "compact";
  saved?: boolean;
  saving?: boolean;
  used?: boolean;
  onSave?: (code: string) => void;
};

function CouponVisual({ coupon }: { coupon: Coupon }) {
  const isPercent = coupon.type === "percent";
  const imageUrl = coupon.imageUrl?.trim();

  return (
    <div
      className={`relative flex w-[38%] min-w-[7.5rem] shrink-0 flex-col items-center justify-center overflow-hidden ${
        imageUrl
          ? "bg-stone-200"
          : isPercent
            ? "bg-gradient-to-br from-amber-50 to-amber-100/90"
            : "bg-gradient-to-br from-stone-100 to-stone-50"
      }`}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Ảnh mã giảm giá ${coupon.code}`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="relative z-[1] flex flex-col items-center px-3 py-5 text-center">
          <span
            className={`mb-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              isPercent
                ? "border-amber-300/80 bg-white/60 text-amber-900"
                : "border-stone-300 bg-white/60 text-stone-700"
            }`}
          >
            {isPercent ? (
              <>
                <FiPercent className="h-3 w-3" aria-hidden />
                Giảm %
              </>
            ) : (
              <>
                <FiTag className="h-3 w-3" aria-hidden />
                Giảm tiền
              </>
            )}
          </span>
          <p
            className={`text-2xl font-bold tracking-tight sm:text-3xl ${
              isPercent ? "text-amber-900" : "text-stone-900"
            }`}
          >
            {formatDiscount(coupon)}
          </p>
        </div>
      )}
      <span className="absolute left-2 top-2 z-[2] rounded-full bg-stone-900/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
        Mã giảm giá
      </span>
      <span
        className="pointer-events-none absolute -right-1 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full bg-stone-50 ring-4 ring-stone-50"
        aria-hidden
      />
    </div>
  );
}

export default function CouponTicketCard({
  coupon,
  variant = "full",
  saved = false,
  saving = false,
  used = false,
  onSave,
}: CouponTicketCardProps) {
  const isPercent = coupon.type === "percent";
  const isCompact = variant === "compact";
  const isLocked = saved || used || saving || !onSave;
  const savedLabel = used ? "Đã dùng" : "Đã lưu";

  return (
    <article className="group relative flex overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all duration-200 hover:border-amber-400/80 hover:shadow-md">
      <CouponVisual coupon={coupon} />

      <div
        className="relative w-0 shrink-0 border-l border-dashed border-stone-300"
        aria-hidden
      />

      <div className={`flex min-w-0 flex-1 flex-col ${isCompact ? "p-4" : "p-4 sm:p-5"}`}>
        <p className="text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
          {formatDiscount(coupon)}
        </p>
        {coupon.maxDiscount && isPercent ? (
          <p className="mt-0.5 text-[11px] font-medium text-amber-800/80">
            Tối đa {formatCurrency(coupon.maxDiscount)}
          </p>
        ) : null}

        {coupon.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-700">
            {coupon.description}
          </p>
        ) : null}

        <ul className="mt-3 space-y-1.5 text-xs text-stone-500">
          <li className="flex items-center gap-1.5">
            <FiTag
              className="h-3.5 w-3.5 shrink-0 text-stone-400"
              aria-hidden
            />
            <span>
              Đơn tối thiểu{" "}
              <span className="font-medium text-stone-700">
                {formatCurrency(coupon.minOrderValue)}
              </span>
            </span>
          </li>
          <li className="flex items-center gap-1.5">
            <FiCalendar
              className="h-3.5 w-3.5 shrink-0 text-stone-400"
              aria-hidden
            />
            <span>
              HSD:{" "}
              <span className="font-medium text-stone-700">
                {formatDate(coupon.endDate)}
              </span>
            </span>
          </li>
        </ul>

        <button
          type="button"
          onClick={() => onSave?.(coupon.code)}
          disabled={isLocked}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
            saved || used
              ? "cursor-default bg-emerald-600 text-white"
              : "cursor-pointer bg-stone-900 text-white hover:bg-stone-800 disabled:cursor-wait disabled:opacity-70"
          }`}
          aria-label={
            saved || used
              ? `${savedLabel} mã ${coupon.code}`
              : `Lưu mã ${coupon.code}`
          }
        >
          {saved || used ? (
            <>
              <FiCheck className="h-4 w-4 shrink-0" aria-hidden />
              <span>{savedLabel}</span>
            </>
          ) : (
            <>
              <span className="truncate font-mono tracking-wide">
                {coupon.code}
              </span>
              <FiBookmark className="h-4 w-4 shrink-0" aria-hidden />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
