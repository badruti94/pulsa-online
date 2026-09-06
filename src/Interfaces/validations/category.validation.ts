import z from 'zod/v3';

export const IdParamsSchema = z.string().uuid();

export const createCategorySchema = z.object({
  name: z.string().min(4),
  slug: z.string().min(4),
  description: z.string().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();
