'use server';

import { prisma } from '@/lib/prisma';
type UsageGranularity = 'MINUTE' | 'HOUR' | 'DAY' | 'MONTH';
import { getWindow } from './windows';
import type { RateLimitUpdate, UsageUpdate } from '@/lib/providers/types';

type RecordArgs = {
  serviceAccountId: string;
  occurredAt: Date;
  requestId?: string;
  method?: string;
  host?: string;
  path?: string;
  statusCode?: number;
  durationMs?: number;
  usage?: UsageUpdate;
  rateLimits?: RateLimitUpdate[];
  storeEvent?: boolean;
};

export async function recordUsage(args: RecordArgs) {
  const {
    serviceAccountId,
    occurredAt,
    requestId,
    method,
    host,
    path,
    statusCode,
    durationMs,
    usage,
    rateLimits = [],
    storeEvent = true,
  } = args;

  const tokensIn = usage?.tokensIn ?? 0;
  const tokensOut = usage?.tokensOut ?? 0;
  const costUsdNano = usage?.costUsdNano ?? 0n;

  const windows: UsageGranularity[] = ['MINUTE', 'DAY', 'MONTH'];

  await prisma.$transaction(async (tx) => {
    if (storeEvent) {
      await tx.usageEvent.create({
        data: {
          serviceAccountId,
          occurredAt,
          requestId,
          method,
          host,
          path,
          statusCode,
          durationMs,
          tokensIn: tokensIn || undefined,
          tokensOut: tokensOut || undefined,
          costUsdNano: costUsdNano !== 0n ? costUsdNano : undefined,
          model: usage?.model,
          metadata: usage?.metadata ? JSON.stringify(usage.metadata) : undefined,
        },
      });
    }

    for (const granularity of windows) {
      const { start, end } = getWindow(granularity, occurredAt);

      await tx.usageAggregate.upsert({
        where: {
          serviceAccountId_granularity_windowStart: {
            serviceAccountId,
            granularity,
            windowStart: start,
          },
        },
        create: {
          serviceAccountId,
          granularity,
          windowStart: start,
          windowEnd: end,
          requests: 1,
          tokensIn,
          tokensOut,
          costUsdNano,
        },
        update: {
          requests: { increment: 1 },
          tokensIn: { increment: tokensIn },
          tokensOut: { increment: tokensOut },
          costUsdNano: { increment: costUsdNano },
        },
      });
    }

    for (const rl of rateLimits) {
      await tx.rateLimitState.upsert({
        where: {
          serviceAccountId_scope: {
            serviceAccountId,
            scope: rl.scope,
          },
        },
        create: {
          serviceAccountId,
          scope: rl.scope,
          limit: rl.limit,
          remaining: rl.remaining,
          resetAt: rl.resetAt,
          raw: rl.raw ? JSON.stringify(rl.raw) : undefined,
        },
        update: {
          limit: rl.limit,
          remaining: rl.remaining,
          resetAt: rl.resetAt,
          raw: rl.raw ? JSON.stringify(rl.raw) : undefined,
        },
      });
    }

    await tx.serviceAccount.update({
      where: { id: serviceAccountId },
      data: { lastUsedAt: occurredAt },
    });
  });
}
