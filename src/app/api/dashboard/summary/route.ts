import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { formatUsdNano } from '@/lib/tracking/windows';

export async function GET() {
  try {
    const accounts = await prisma.serviceAccount.findMany({
      where: { isActive: true },
      include: {
        provider: true,
        rateLimits: true,
        billingState: true,
        _count: { select: { usageEvents: true } },
      },
    });

    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [todayAgg, weekAgg, monthAgg] = await Promise.all([
      prisma.usageAggregate.findMany({
        where: { granularity: 'DAY', windowStart: todayStart },
      }),
      prisma.usageAggregate.findMany({
        where: { granularity: 'DAY', windowStart: { gte: weekStart } },
      }),
      prisma.usageAggregate.findMany({
        where: { granularity: 'DAY', windowStart: { gte: monthStart } },
      }),
    ]);

    const accountStats = accounts.map((account) => {
      const today = todayAgg
        .filter((a) => a.serviceAccountId === account.id)
        .reduce((sum, a) => sum + a.costUsdNano, 0n);
      
      const week = weekAgg
        .filter((a) => a.serviceAccountId === account.id)
        .reduce((sum, a) => sum + a.costUsdNano, 0n);
      
      const month = monthAgg
        .filter((a) => a.serviceAccountId === account.id)
        .reduce((sum, a) => sum + a.costUsdNano, 0n);

      const criticalLimit = account.rateLimits
        .filter((rl) => rl.remaining !== null && rl.limit !== null)
        .sort((a, b) => (a.remaining! / a.limit!) - (b.remaining! / b.limit!))[0];

      return {
        id: account.id,
        label: account.label,
        provider: account.provider.name,
        category: account.provider.category,
        isActive: account.isActive,
        lastUsedAt: account.lastUsedAt,
        stats: {
          today: formatUsdNano(today),
          week: formatUsdNano(week),
          month: formatUsdNano(month),
        },
        rateLimit: criticalLimit ? {
          scope: criticalLimit.scope,
          remaining: criticalLimit.remaining,
          limit: criticalLimit.limit,
          percent: Math.round((criticalLimit.remaining! / criticalLimit.limit!) * 100),
          resetAt: criticalLimit.resetAt,
        } : null,
        credits: account.billingState ? {
          remaining: account.billingState.creditsRemainingNano 
            ? formatUsdNano(account.billingState.creditsRemainingNano)
            : null,
          currency: account.billingState.creditsUnit || account.billingState.currency,
        } : null,
      };
    });

    const totalToday = todayAgg.reduce((sum, a) => sum + a.costUsdNano, 0n);
    const totalWeek = weekAgg.reduce((sum, a) => sum + a.costUsdNano, 0n);
    const totalMonth = monthAgg.reduce((sum, a) => sum + a.costUsdNano, 0n);

    return NextResponse.json({
      summary: {
        totalToday: formatUsdNano(totalToday),
        totalWeek: formatUsdNano(totalWeek),
        totalMonth: formatUsdNano(totalMonth),
        activeAccounts: accounts.length,
        totalRequests: accounts.reduce((sum, a) => sum + a._count.usageEvents, 0),
      },
      accounts: accountStats,
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 });
  }
}
