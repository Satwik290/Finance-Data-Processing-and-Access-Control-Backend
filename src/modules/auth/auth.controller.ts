import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendTokenResponse } from '../../utils/jwt';
import * as authService from './auth.service';

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const newUser = await authService.registerUser(req.body);
  sendTokenResponse(newUser, 201, res);
});

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const user = await authService.loginUser(req.body);
  sendTokenResponse(user, 200, res);
});

export const logout = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ status: 'success' });
});

export const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: {
        id: req.user.id,
        email: req.user.email,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        role: req.user.role,
        status: req.user.status,
      },
    },
  });
});
