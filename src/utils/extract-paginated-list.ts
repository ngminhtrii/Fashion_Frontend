/** API phân trang trả `data` là mảng; một số endpoint bọc trong object. */
export function extractPaginatedList<T = unknown>(
  data: T[] | { returnRequests?: T[]; cancelRequests?: T[] } | unknown,
): T[] {
  if (!data || typeof data !== "object") return [];
  if (Array.isArray(data)) {
    // Legacy BE bug: data = [items[], total]
    if (
      data.length === 2 &&
      Array.isArray(data[0]) &&
      typeof data[1] === "number"
    ) {
      return data[0] as T[];
    }
    return data as T[];
  }
  const obj = data as { returnRequests?: T[]; cancelRequests?: T[] };
  if (Array.isArray(obj.returnRequests)) return obj.returnRequests;
  if (Array.isArray(obj.cancelRequests)) return obj.cancelRequests;
  return [];
}