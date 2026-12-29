import { orderStatusLabel } from "./order-status";

const ORDER_HISTORY_STATUS_LABEL: Record<string, string> = {
  return_requested: "Yêu cầu trả hàng",
  return_approved: "Duyệt yêu cầu trả hàng",
  return_rejected: "Từ chối yêu cầu trả hàng",
  return_tracking: "Cập nhật vận đơn trả hàng",
  cancel_requested: "Yêu cầu hủy đơn",
  cancel_rejected: "Từ chối yêu cầu hủy đơn",
  payment_paid: "Thanh toán thành công",
};

/** Nhãn dòng timeline lịch sử đơn (ưu tiên sự kiện trả/hủy, tương thích bản cũ lưu `delivered`). */
export function orderHistoryStatusLabel(
  status: string,
  note?: string,
): string {
  const key = status.toLowerCase();
  if (ORDER_HISTORY_STATUS_LABEL[key]) {
    return ORDER_HISTORY_STATUS_LABEL[key];
  }

  const text = note?.trim() ?? "";
  if (key === "delivered" && text) {
    if (text.includes("Khách gửi yêu cầu trả hàng")) {
      return ORDER_HISTORY_STATUS_LABEL.return_requested;
    }
    if (text.includes("Duyệt yêu cầu trả hàng")) {
      return ORDER_HISTORY_STATUS_LABEL.return_approved;
    }
    if (text.includes("Từ chối yêu cầu trả hàng")) {
      return ORDER_HISTORY_STATUS_LABEL.return_rejected;
    }
  }

  return orderStatusLabel(status);
}

/** Ghi chú timeline (bỏ tiền tố cũ khi đã tách nhãn riêng). */
export function formatOrderHistoryNote(status: string, note: string): string {
  const key = status.toLowerCase();
  if (key === "delivered") {
    const prefixes = [
      "Khách gửi yêu cầu trả hàng:",
      "Duyệt yêu cầu trả hàng:",
      "Từ chối yêu cầu trả hàng:",
    ];
    for (const prefix of prefixes) {
      if (note.startsWith(prefix)) {
        return note.slice(prefix.length).trim();
      }
    }
    if (note.startsWith("Duyệt yêu cầu trả hàng")) {
      return note.replace(/^Duyệt yêu cầu trả hàng:?\s*/, "").trim();
    }
  }
  if (/^Phân công người giao hàng #\d+$/i.test(note)) {
    return "";
  }
  if (/^Đổi người giao hàng( từ #\d+)? sang #\d+$/i.test(note)) {
    return "";
  }
  return note.replace(/#\d+/g, "").replace(/\s{2,}/g, " ").trim();
}