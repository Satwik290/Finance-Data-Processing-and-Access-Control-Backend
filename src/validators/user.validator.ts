import { z } from 'zod';
import { ROLES } from '../constants';

export const updateUserSchema = z.object({
  first_name: z.string().min(2).optional(),
  last_name: z.string().min(2).optional(),
});

export const updateUserAdminSchema = z.object({
  role: z.enum([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});
