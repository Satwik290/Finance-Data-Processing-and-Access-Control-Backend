import { z } from 'zod';

export const validateRequest = (schema: z.ZodSchema) => {
  return async (req: any, res: any, next: any) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error) {
      next(error); // This will be caught by errorHandler.ts as ZodError
    }
  };
};

export const validateQuery = (schema: z.ZodSchema) => {
  return async (req: any, res: any, next: any) => {
    try {
      await schema.parseAsync(req.query);
      next();
    } catch (error) {
      next(error);
    }
  };
};
