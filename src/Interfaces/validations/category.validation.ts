import z from 'zod/v3';

export const IdParamsSchema = z.string().uuid('ID tidak valid');

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(4, 'Nama kategori minimal 4 karakter')
    .max(120, 'Nama kategori maksimal 120 karakter'),
  slug: z
    .string()
    .min(4, 'Slug minimal 4 karakter')
    .max(120, 'Slug maksimal 120 karakter')
    .regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan tanda minus'),
  description: z
    .string()
    .max(500, 'Deskripsi maksimal 500 karakter')
    .optional(),
});

export const updateCategorySchema = createCategorySchema.partial();
