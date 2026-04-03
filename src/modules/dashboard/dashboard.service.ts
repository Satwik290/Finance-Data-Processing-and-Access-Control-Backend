import { prisma } from '../../utils/prisma';

export const getDashboardStats = async (userId: string) => {
  const records = await prisma.financialRecord.findMany({
    where: { user_id: userId, deleted_at: null },
    select: { amount: true, type: true },
  });

  let totalIncome = 0;
  let totalExpense = 0;

  records.forEach((record: any) => {
    if (record.type === 'INCOME') totalIncome += Number(record.amount);
    if (record.type === 'EXPENSE') totalExpense += Number(record.amount);
  });

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
  };
};
