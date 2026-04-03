import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { AppError } from '../../utils/AppError';
import * as userService from './user.service';

export const getAllUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const users = await userService.getAllUsers();
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users },
  });
});

export const updateMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const updatedUser = await userService.updateUser(req.user.id, req.body);
  res.status(200).json({
    status: 'success',
    data: { user: updatedUser },
  });
});

// Admin only
export const updateUserStatusRole = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const updatedUser = await userService.updateUser(req.params.id as string, req.body);
  res.status(200).json({
    status: 'success',
    data: { user: updatedUser },
  });
});
