import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const alerts = await prisma.alertRule.findMany({
      where: { isEnabled: true },
      include: {
        serviceAccount: { include: { provider: true } },
        events: {
          orderBy: { triggeredAt: 'desc' },
          take: 5,
        },
      },
    });

    const recentTriggers = await prisma.alertEvent.findMany({
      where: { resolvedAt: null },
      include: { rule: true },
      orderBy: { triggeredAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      activeRules: alerts.map((rule) => ({
        id: rule.id,
        name: rule.name,
        account: rule.serviceAccount?.label || 'All accounts',
        provider: rule.serviceAccount?.provider.name,
        metric: rule.metric,
        operator: rule.operator,
        threshold: rule.thresholdInt || rule.thresholdUsdNano || rule.thresholdPercent,
        lastTriggered: rule.lastTriggeredAt,
      })),
      recentTriggers: recentTriggers.map((event) => ({
        id: event.id,
        ruleName: event.rule.name,
        triggeredAt: event.triggeredAt,
        context: event.context ? JSON.parse(event.context) : null,
      })),
    });
  } catch (error) {
    console.error('Alerts error:', error);
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 });
  }
}
