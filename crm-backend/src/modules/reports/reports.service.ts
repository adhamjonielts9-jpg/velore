// ============================================================
// REPORTS SERVICE — Dashboard va grafiklar uchun data
// ============================================================

import { prisma } from '../../database/prisma/prisma.client';

export class ReportsService {
  async getDashboardStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalCustomers,
      newCustomersThisMonth,
      newCustomersLastMonth,
      totalDeals,
      wonDeals,
      lostDeals,
      activeDeals,
      totalTasks,
      completedTasks,
      overdueTasks,
      todayMeetings,
      topEmployees,
      revenueThisMonth,
      revenueTotal,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.customer.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.customer.count({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
      prisma.deal.count(),
      prisma.deal.count({ where: { stage: 'WON' } }),
      prisma.deal.count({ where: { stage: 'LOST' } }),
      prisma.deal.count({ where: { stage: { notIn: ['WON', 'LOST'] } } }),
      prisma.task.count(),
      prisma.task.count({ where: { status: 'COMPLETED' } }),
      prisma.task.count({ where: { dueDate: { lt: now }, status: { not: 'COMPLETED' } } }),
      prisma.meeting.count({ where: { dateTime: { gte: new Date(now.setHours(0, 0, 0, 0)), lt: new Date(now.setHours(23, 59, 59, 999)) } } }),
      // Top 5 xodim — won deals soni bo'yicha
      prisma.deal.groupBy({
        by: ['ownerId'],
        where: { stage: 'WON' },
        _count: { id: true },
        _sum: { value: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
      // Bu oy daromad
      prisma.deal.aggregate({
        where: { stage: 'WON', updatedAt: { gte: startOfMonth } },
        _sum: { value: true },
      }),
      // Jami daromad
      prisma.deal.aggregate({
        where: { stage: 'WON' },
        _sum: { value: true },
      }),
    ]);

    // Top xodimlar ma'lumotlarini to'ldirish
    const topEmployeeIds = topEmployees.map((e) => e.ownerId);
    const employees = await prisma.user.findMany({
      where: { id: { in: topEmployeeIds } },
      select: { id: true, fullName: true, avatarUrl: true, department: true },
    });

    const topEmployeesFormatted = topEmployees.map((e) => ({
      user: employees.find((u) => u.id === e.ownerId),
      dealsWon: e._count.id,
      revenue: Number(e._sum.value ?? 0),
    }));

    const conversionRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100 * 100) / 100 : 0;
    const customerGrowth = newCustomersLastMonth > 0
      ? Math.round(((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100)
      : 0;

    return {
      customers: {
        total: totalCustomers,
        newThisMonth: newCustomersThisMonth,
        growthPercent: customerGrowth,
      },
      deals: {
        total: totalDeals,
        active: activeDeals,
        won: wonDeals,
        lost: lostDeals,
        conversionRate,
      },
      revenue: {
        total: Number(revenueTotal._sum.value ?? 0),
        thisMonth: Number(revenueThisMonth._sum.value ?? 0),
      },
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        overdue: overdueTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      },
      todayMeetings,
      topEmployees: topEmployeesFormatted,
    };
  }

  async getSalesChart(from: Date, to: Date, groupBy: 'day' | 'month') {
    const deals = await prisma.deal.findMany({
      where: { stage: 'WON', updatedAt: { gte: from, lte: to } },
      select: { value: true, updatedAt: true },
      orderBy: { updatedAt: 'asc' },
    });

    const grouped: Record<string, { label: string; count: number; revenue: number }> = {};

    for (const deal of deals) {
      const date = deal.updatedAt;
      const key = groupBy === 'month'
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

      if (!grouped[key]) grouped[key] = { label: key, count: 0, revenue: 0 };
      grouped[key].count += 1;
      grouped[key].revenue += Number(deal.value);
    }

    return Object.values(grouped);
  }

  async getPipelineChart() {
    const stages = ['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'] as const;
    const results = await prisma.deal.groupBy({
      by: ['stage'],
      _count: { id: true },
      _sum: { value: true },
    });

    return stages.map((stage) => {
      const found = results.find((r) => r.stage === stage);
      return {
        stage,
        count: found?._count.id ?? 0,
        totalValue: Number(found?._sum.value ?? 0),
      };
    });
  }
}

export const reportsService = new ReportsService();
