type ApiErrorBody = {
  message?: string;
  errors?: { field?: string; message: string }[];
};

/**
 * Lấy message lỗi từ response API
 * @param err - Lỗi
 * @param fallback - Message lỗi mặc định
 * @returns Message lỗi
 */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== "object" || !("response" in err)) {
    return fallback;
  }
  const data = (err as { response?: { data?: ApiErrorBody } }).response?.data;
  return data?.errors?.[0]?.message ?? data?.message ?? fallback;
}
