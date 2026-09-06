export interface WalletResponse {
  total_payment: number;
  payment_number: string;
  expired_at: string;
}

export interface SupplierResponse {
  transactionId: string;
  status: string;
}
