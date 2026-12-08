import { z } from 'zod/v3';

export const IdParamsSchema = z.string().uuid('ID tidak valid');

const DELIVERED_STATUS_FIELDS = ['unsent', 'waiting', 'success'];

export const createOrderSchema = z.object({
  product: z.string().min(5, 'Nama produk tidak valid'),
  product_code: z.string().min(2, 'Kode produk tidak valid'),
  phone_number: z
    .string()
    .min(10, 'Nomor HP minimal 10 digit')
    .regex(/^08\d+$/, 'Nomor HP harus diawali 08 dan hanya angka'),
  category_id: z.string().uuid('Kategori tidak valid'),
});

export const webhookPaymentSchema = z.object({
  order_id: z.string().uuid(),
  amount: z.number().nonnegative().optional(),
  project: z.string().optional(),
  status: z.string().optional(),
  payment_method: z.string().optional(),
  completed_at: z.string().optional(),
});

export const webhookSupplierSchema = z.object({
  result: z.string().optional(),
  message: z.string().optional(),
  data: z.union([
    z.object({
      trxid: z.string().optional(),
      data: z.string().optional(),
      service: z.string().optional(),
      status: z.string().optional(),
      note: z.string().optional(),
      price: z.number().optional(),
    }),
    z.array(
      z.object({
        trxid: z.string().optional(),
        data: z.string().optional(),
        service: z.string().optional(),
        status: z.string().optional(),
        note: z.string().optional(),
        price: z.number().optional(),
      }),
    ),
  ]),
});

export const ordersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  category_name: z.coerce.string().optional(),
  delivered_status: z.coerce
    .string()
    .optional()
    .refine((v: string) => {
      if (!v) return true;
      return DELIVERED_STATUS_FIELDS.includes(v);
    }, 'invalid delivered_status_fields'),
});
