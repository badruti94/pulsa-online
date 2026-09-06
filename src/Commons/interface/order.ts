export interface OrderResult {
  id: string;
  product: string;
  amount: number;
  phone_number: string;
  total_payment: number;
  payment_number: string;
  expired_at: string;
  payment_status?: string | null;
  delivered_status?: string | null;
  category_name: string;
}

export interface OrdersResult {
  id: string;
  product: string;
  total_payment: number;
  payment_status?: string | null;
  delivered_status?: string | null;
  created_at: string;
  category_name: string;
}
