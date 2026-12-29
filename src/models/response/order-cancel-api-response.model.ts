import type { CancelRequest } from "../order/cancel-request.model";
import type { Order } from "../order/order.model";

export interface CancelRequestsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/** User: `data.cancelRequests`; admin phân trang: `data` là mảng, `pagination` cùng cấp. */
export interface CancelRequestsResponse {
  success: boolean;
  message: string;
  data:
    | CancelRequest[]
    | {
        cancelRequests: CancelRequest[];
        pagination?: CancelRequestsPagination;
      };
  pagination?: CancelRequestsPagination;
}

export interface CancelOrderResponse {
  success: boolean;
  message: string;
  data: {
    message: string;
    cancelRequest?: CancelRequest;
  };
}

export interface ProcessCancelRequestResponse {
  success: boolean;
  message: string;
  data: {
    cancelRequest: CancelRequest;
    order?: Order;
  };
}
