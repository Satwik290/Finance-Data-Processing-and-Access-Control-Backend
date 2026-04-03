import { z } from 'zod';

export const createRecordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1),
  transaction_date: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)), // flexible ISO 8601 or YYYY-MM-DD
  notes: z.string().optional(),
});

export const updateRecordSchema = createRecordSchema.partial();
