/**
 * Utility to handle API errors in a consistent way
 */

export interface ApiErrorResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Formats error message from API response
 * @param error - Axios error object
 * @returns Formatted error message
 */
export const getErrorMessage = (error: unknown): string => {
  if (
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "data" in error.response &&
    error.response.data
  ) {
    const data = error.response.data as ApiErrorResponse;

    if (data.message) {
      return data.message;
    }

    if (data.errors) {
      const errorMessages = Object.values(data.errors).flat();
      return errorMessages.join(", ");
    }
  }

  if (error instanceof Error) {
    return error.message;
  }
  return "Đã xảy ra lỗi, vui lòng thử lại sau";
};
