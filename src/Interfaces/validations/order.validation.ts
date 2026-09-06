import { z } from 'zod/v3';

export const IdParamsSchema = z.string().uuid();

const DELIVERED_STATUS_FIELDS = ['unsent', 'waiting', 'success'];

export const createOrderSchema = z.object({
  product: z.string().min(5),
  product_code: z.string().min(2),
  amount: z.number().nonnegative(),
  phone_number: z
    .string()
    .min(10)
    .regex(/^08\d+$/, 'No HP tidak valid'),
  category_id: z.string().uuid(),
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
