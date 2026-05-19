export interface VnpayVerifyResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    validSignature: boolean;
    paymentStatus: string;
    orderId?: string;
    orderCode?: string;
    transactionId?: string;
    amount?: number;
    message: string;
    gatewaySuccess: boolean;
  };
}
