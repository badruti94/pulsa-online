import z from 'zod/v3';

export const typeSchema = z.string().min(4);
export const phoneNumberSchema = z
  .string()
  .min(10)
  .regex(/^08\d+$/, 'No HP tidak valid');
