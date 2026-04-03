import jwt from 'jsonwebtoken';
import { config } from '../config';
import { Response } from 'express';

export const signToken = (id: string, role: string) => {
  return jwt.sign({ id, role }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as any,
  });
};

export const sendTokenResponse = (user: any, statusCode: number, res: Response) => {
  const token = signToken(user.id, user.role);

  // Parse expiresIn to handle days appropriately or default to 1 day
  const expiresInDays = parseInt(config.JWT_EXPIRES_IN) || 1;
  const cookieOptions = {
    expires: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: config.NODE_ENV === 'production',
  };

  res.cookie('jwt', token, cookieOptions);

  res.status(statusCode).json({
    status: 'success',
    token, // Provided in body as well for backup
    data: {
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
      },
    },
  });
};
