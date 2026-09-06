export class WebhookPaymentDto {
  amount: number;
  order_id: string;
  project: string;
  status: string;
  payment_method: string;
  completed_at: string;
}

export class WebhookSupplierDto {
  result: string;
  data: {
    trxid: string;
    data: string;
    service: string;
    status: string;
    note: string;
    price: number;
  }[];
  message: string;
}
