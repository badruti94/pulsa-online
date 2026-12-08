export class WebhookPaymentDto {
  amount: number;
  order_id: string;
  project: string;
  status: string;
  payment_method: string;
  completed_at: string;
}

export interface SupplierWebhookItem {
  trxid: string;
  data: string;
  service: string;
  status: string;
  note: string;
  price: number;
}

export class WebhookSupplierDto {
  result: string;
  data: SupplierWebhookItem | SupplierWebhookItem[];
  message: string;
}
