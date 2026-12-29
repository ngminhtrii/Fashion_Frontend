export const RETURN_REASON_CATEGORY = {
  WRONG_SIZE: "wrong_size",
  DEFECTIVE: "defective",
  WRONG_ITEM: "wrong_item",
  NOT_AS_DESCRIBED: "not_as_described",
  CHANGE_MIND: "change_mind",
} as const;

export type ReturnReasonCategory =
  (typeof RETURN_REASON_CATEGORY)[keyof typeof RETURN_REASON_CATEGORY];

export const RETURN_REASON_LABEL: Record<ReturnReasonCategory, string> = {
  wrong_size: "Sai kích thước",
  defective: "Sản phẩm lỗi / hỏng",
  wrong_item: "Giao nhầm hàng",
  not_as_described: "Không đúng mô tả / hình ảnh",
  change_mind: "Đổi ý / không còn nhu cầu",
};

export const RETURN_REQUEST_WINDOW_DAYS = 7;

export const RETURN_REQUEST_STATUS_LABEL: Record<string, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt — gửi hàng về",
  rejected: "Đã từ chối",
  completed: "Hoàn tất",
};