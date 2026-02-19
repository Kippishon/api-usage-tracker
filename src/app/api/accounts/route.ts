import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');

    if (!accountId) {
      return NextResponse.json({ error: 'accountId required' }, { status: 400 });
    }

    const account = await prisma.serviceAccount.findUnique({
      where: { id: accountId },
      include: {
        provider: true,
        rateLimits: true,
        billingState: true,
        usageAggregates: {
          where: { granularity: 'DAY' },
          orderBy: { windowStart: 'desc' },
          take: 30,
        },
        usageEvents: {
          orderBy: { occurredAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    return NextResponse.json({
      account: {
        id: account.id,
        label: account.label,
        provider: account.provider.name,
        category: account.provider.category,
        isActive: account.isActive,
        note: account.note,
        lastUsedAt: account.lastUsedAt,
        createdAt: account.createdAt,
      },
      rateLimits: account.rateLimits,
      billing: account.billingState,
      usageHistory: account.usageAggregates.map((agg) => ({
        date: agg.windowStart,
        requests: agg.requests,
        tokensIn: agg.tokensIn,
        tokensOut: agg.tokensOut,
        costUsd: Number(agg.costUsdNano) / 1_000_000_000,
      })),
      recentEvents: account.usageEvents.map((event) => ({
        id: event.id,
        occurredAt: event.occurredAt,
        method: event.method,
        path: event.path,
        statusCode: event.statusCode,
        durationMs: event.durationMs,
        tokensIn: event.tokensIn,
        tokensOut: event.tokensOut,
        costUsd: event.costUsdNano ? Number(event.costUsdNano) / 1_000_000_000 : null,
        model: event.model,
      })),
    });
  } catch (error) {
    console.error('Account detail error:', error);
    return NextResponse.json({ error: 'Failed to fetch account details' }, { status: 500 });
  }
}
