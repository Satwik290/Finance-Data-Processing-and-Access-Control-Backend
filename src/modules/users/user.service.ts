import { prisma } from '../../utils/prisma';

export const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
      role: true,
      status: true,
      created_at: true,
    },
  });
};

export const getUserById = async (id: string) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
      role: true,
      status: true,
      created_at: true,
    },
  });
};

export const updateUser = async (id: string, data: any) => {
  return await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      first_name: true,
      last_name: true,
      role: true,
      status: true,
    },
  });
};
