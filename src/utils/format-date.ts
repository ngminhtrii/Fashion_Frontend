import { format } from "date-fns";
import { vi } from "date-fns/locale";

export function isValidDate(value: Date): boolean {
  return !Number.isNaN(value.getTime());
}

export function formatDateSafe(
  dateString: string | undefined | null,
  pattern = "dd/MM/yyyy",
): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (!isValidDate(date)) return "—";
  return format(date, pattern, { locale: vi });
}
