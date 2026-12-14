import { z } from 'zod';

export const createItemSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).default(''),
});

export const itemResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  createdAt: z.string(),
});

export const itemParamsSchema = z.object({
  id: z.string(),
});

export type CreateItem = z.input<typeof createItemSchema>;
export type ItemResponse = z.infer<typeof itemResponseSchema>;
