import type { ArticleStatus } from "../../../models/blog.model";

export const STATUS_OPTIONS: { id: ArticleStatus | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "draft", label: "Bản nháp" },
  { id: "published", label: "Đã xuất bản" },
  { id: "archived", label: "Lưu trữ" },
];

export const statusLabel: Record<ArticleStatus, string> = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  archived: "Lưu trữ",
};

export const statusClass: Record<ArticleStatus, string> = {
  draft: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  archived: "bg-slate-100 text-slate-600",
};

export function formatBlogArticleDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN");
}