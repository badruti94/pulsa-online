export class Order {
  public readonly id: string;
  product: string;
  product_code: string;
  amount: number;
  phone_number: string;
  total_payment: number | null;
  payment_number: string | null;
  expired_at: string | null;
  payment_status: string | null;
  delivered_status: string | null;
  delivered_attempts: number | null;
  user_id: string;
  category_id: string;
  supplier_trx_id: string | null;
  created_at: string;
}
