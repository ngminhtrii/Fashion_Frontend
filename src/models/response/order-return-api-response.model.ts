import type { ReturnRequest } from "../order/return-request.model";

export interface ReturnRequestsResponse {
  success: boolean;
  message: string;
  data: ReturnRequest[] | { returnRequests: ReturnRequest[] };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SubmitReturnRequestResponse {
  success: boolean;
  message: string;
  data: ReturnRequest;
}