import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { AppError } from '../../utils/AppError';
import * as recordService from './record.service';

export const create = catchAsync(async (req: Request, res: Response) => {
  const record = await recordService.createRecord(req.user.id, req.body);
  res.status(201).json({ status: 'success', data: { record } });
});

export const getAll = catchAsync(async (req: Request, res: Response) => {
  const result = await recordService.getRecords(req.user.id, req.user.role, req.query);
  res.status(200).json({ status: 'success', data: result });
});

export const update = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const record = await recordService.updateRecord(req.params.id as string, req.user.id, req.user.role, req.body);
  if (!record) return next(new AppError('Record not found or access denied', 404));
  res.status(200).json({ status: 'success', data: { record } });
});

export const remove = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const record = await recordService.softDeleteRecord(req.params.id as string, req.user.id, req.user.role);
  if (!record) return next(new AppError('Record not found or access denied', 404));
  res.status(204).json({ status: 'success', data: null });
});
