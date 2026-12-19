export type CouponDisplayStatus =
  | "active"
  | "inactive"
  | "expired"
  | "archived"
  | "scheduled";

export function resolveCouponDisplayStatus(input: {
  status: string;
  startDate: string;
  endDate: string;
  now?: Date;
}): CouponDisplayStatus {
  if (input.status === "archived") return "archived";
  if (input.status === "inactive") return "inactive";

  const now = input.now ?? new Date();
  const end = new Date(input.endDate);
  const start = new Date(input.startDate);

  if (!Number.isNaN(end.getTime()) && end.getTime() < now.getTime()) {
    return "expired";
  }
  if (input.status === "expired") return "expired";
  if (!Number.isNaN(start.getTime()) && start.getTime() > now.getTime()) {
    return "scheduled";
  }
  return "active";
}

export function couponDisplayStatusLabel(status: string) {
  if (status === "active") return "Đang hoạt động";
  if (status === "scheduled") return "Chưa bắt đầu";
  if (status === "expired") return "Hết hạn";
  if (status === "archived") return "Lưu trữ";
  return "Ngừng hoạt động";
}
