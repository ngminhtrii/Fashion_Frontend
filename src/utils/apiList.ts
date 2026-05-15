/** Extract list items from API body `{ success, data: T[] }` (axios `res.data`). */
export function parseApiList<T>(payload: unknown): T[] {
  if (payload == null) return [];
  if (Array.isArray(payload)) return payload as T[];
  if (typeof payload !== "object") return [];

  const body = payload as Record<string, unknown>;
  if (Array.isArray(body.data)) return body.data as T[];

  const nested = body.data;
  if (nested != null && typeof nested === "object" && !Array.isArray(nested)) {
    const inner = (nested as Record<string, unknown>).data;
    if (Array.isArray(inner)) return inner as T[];
  }

  if (Array.isArray(body.products)) return body.products as T[];
  if (Array.isArray(body.sizes)) return body.sizes as T[];

  return [];
}
