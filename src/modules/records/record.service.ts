import { prisma } from '../../utils/prisma';

export const createRecord = async (userId: string, data: any) => {
  return await prisma.financialRecord.create({
    data: {
      ...data,
      user_id: userId,
      transaction_date: new Date(data.transaction_date),
    },
  });
};

export const getRecords = async (userId: string, role: string, query: any) => {
  let filters: any = { deleted_at: null };

  if (role === 'VIEWER') {
    filters.user_id = userId;
  }

  if (query.search) {
    filters.OR = [
      { category: { contains: query.search, mode: 'insensitive' } },
      { notes: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const page = parseInt(query.page || '1', 10);
  const limit = parseInt(query.limit || '10', 10);
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where: filters,
      skip,
      take: limit,
      orderBy: { transaction_date: 'desc' },
      include: {
        user: { select: { id: true, first_name: true, last_name: true, email: true } }
      }
    }),
    prisma.financialRecord.count({ where: filters }),
  ]);

  return { records, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const updateRecord = async (id: string, userId: string, role: string, data: any) => {
  let whereClause: any = { id, deleted_at: null };
  if (role === 'VIEWER') {
    whereClause.user_id = userId;
  }

  const existing = await prisma.financialRecord.findFirst({ where: whereClause });
  if (!existing) return null;

  const updateData = { ...data };
  if (updateData.transaction_date) {
    updateData.transaction_date = new Date(updateData.transaction_date);
  }

  return await prisma.financialRecord.update({
    where: { id },
    data: updateData,
  });
};

export const softDeleteRecord = async (id: string, userId: string, role: string) => {
  let whereClause: any = { id, deleted_at: null };
  if (role === 'VIEWER') {
    whereClause.user_id = userId;
  }

  const existing = await prisma.financialRecord.findFirst({ where: whereClause });
  if (!existing) return null;

  return await prisma.financialRecord.update({
    where: { id },
    data: { deleted_at: new Date() },
  });
};
