import z from 'zod/v3';

export const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'Nama wajib diisi')
    .max(120, 'Nama maksimal 120 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(200, 'Password maksimal 200 karakter')
    .regex(/[0-9]/, 'Password harus memuat angka'),
});

export const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z
    .string()
    .min(8, 'Password minimal 8 karakter')
    .max(200, 'Password maksimal 200 karakter'),
});

export const verifyRegisterSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  otp: z.string().regex(/^\d{6}$/, 'Kode OTP harus 6 angka'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'refreshToken wajib diisi'),
});

export const forgetPasswordSchema = z.object({
  email: z.string().email('Format email tidak valid'),
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  otp: z.string().regex(/^\d{6}$/, 'Kode OTP harus 6 angka'),
  new_password: z
    .string()
    .min(8, 'Password baru minimal 8 karakter')
    .max(200, 'Password baru maksimal 200 karakter')
    .regex(/[0-9]/, 'Password baru harus memuat angka'),
});
