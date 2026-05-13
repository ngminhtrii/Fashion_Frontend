import type { Coupon } from "../model/coupon.model";

export function toNumeric(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Coupon row as returned by Prisma / Express JSON (camelCase). */
export type ServerCouponRecord = {
  id: string;
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: unknown;
  maxDiscount?: unknown | null;
  minOrderValue: unknown;
  startDate: string;
  endDate: string;
  maxUses?: number | null;
  currentUses: number;
  status: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

export function serverCouponToPublicCoupon(c: ServerCouponRecord): Coupon {
  const md = c.maxDiscount;
  return {
    coupon_id: c.id,
    code: c.code,
    description: c.description,
    type: c.type,
    value: toNumeric(c.value),
    max_discount:
      md === null || md === undefined ? undefined : toNumeric(md),
    min_order_value: toNumeric(c.minOrderValue),
    start_date: c.startDate,
    end_date: c.endDate,
    max_uses: c.maxUses ?? undefined,
    current_uses: c.currentUses,
    status: c.status as Coupon["status"],
    is_public: c.isPublic,
    created_at: c.createdAt,
    updated_at: c.updatedAt,
  };
}

export function formatDateYmdForInput(iso: string): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

/** Admin form uses YYYY-MM-DD; API expects parseable ISO strings. */
export function expandYmdToApiRange(startYmd: string, endYmd: string) {
  const start = startYmd.includes("T")
    ? startYmd
    : `${startYmd}T00:00:00.000Z`;
  const end = endYmd.includes("T") ? endYmd : `${endYmd}T23:59:59.999Z`;
  return { startDate: start, endDate: end };
}
