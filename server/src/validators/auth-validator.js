import { z } from 'zod';

export const googleCallbackQuerySchema = z.object({
  code: z.string().trim().min(1).max(2048).optional(),
  state: z.string().trim().min(16).max(256).optional(),
  error: z.string().trim().max(256).optional(),
});

export const googleTokenBodySchema = z.object({
  credential: z.string().trim().min(20).max(8192),
});

export const adminVerifyBodySchema = z.object({
  password: z.string().min(1, 'Admin password is required.').max(256),
});

export const inquiryStatusBodySchema = z.object({
  status: z.enum(['new', 'in_review', 'quoted', 'closed']),
});

export const inquiryCreateBodySchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(160),
  company: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().toLowerCase().email('Valid email address is required.').max(191),
  phone: z.string().trim().max(40).optional().default(''),
  industry: z.string().trim().max(120).optional().default(''),
  product: z.string().trim().max(191).optional().default(''),
  quantity: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(1, 'Brush specifications are required.').max(4000),
});
