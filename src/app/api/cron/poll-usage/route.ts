import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { decryptSecret } from '@/lib/crypto/secrets';
import { adaptersByProviderSlug } from '@/lib/providers';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    
    if (token !== process.env.CRON_TOKEN) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const accounts = await prisma.serviceAccount.findMany({
      where: { isActive: true, provider: { supportsUsagePolling: true } },
      include: { provider: true },
    });

    const results = await Promise.allSettled(
      accounts.map(async (acct) => {
        const adapter = adaptersByProviderSlug[acct.provider.slug];
        if (!adapter?.pollUsage) return { account: acct.id, status: 'no-poll' };

        const cred = await prisma.apiCredential.findFirst({
          where: { serviceAccountId: acct.id, isActive: true },
          orderBy: { createdAt: 'desc' },
        });
        if (!cred) return { account: acct.id, status: 'no-cred' };

        const secret = decryptSecret(cred.encryptedValue);
        const polled = await adapter.pollUsage({ secret });

        await prisma.$transaction(async (tx) => {
          await tx.quotaSnapshot.create({
            data: {
              serviceAccountId: acct.id,
              capturedAt: new Date(),
              creditsRemainingNano: polled.creditsRemainingNano,
              currency: polled.currency,
              resetAt: polled.resetAt,
              source: 'poll',
              raw: polled.raw ? JSON.stringify(polled.raw) : undefined,
            },
          });

          await tx.billingState.upsert({
            where: { serviceAccountId: acct.id },
            create: {
              serviceAccountId: acct.id,
              currency: polled.currency ?? 'USD',
              creditsRemainingNano: polled.creditsRemainingNano,
              raw: polled.raw ? JSON.stringify(polled.raw) : undefined,
            },
            update: {
              currency: polled.currency ?? 'USD',
              creditsRemainingNano: polled.creditsRemainingNano,
              raw: polled.raw ? JSON.stringify(polled.raw) : undefined,
            },
          });
        });

        return { account: acct.id, status: 'ok' };
      })
    );

    await prisma.jobRun.create({
      data: {
        jobName: 'poll-usage',
        status: 'success',
        message: `Polled ${accounts.length} accounts`,
        metadata: JSON.stringify(results.map((r) => (r.status === 'fulfilled' ? r.value : { error: r.reason }))),
      },
    });

    return NextResponse.json({
      ok: true,
      accounts: accounts.length,
      results: results.map((r) => (r.status === 'fulfilled' ? r.value : { error: 'failed' })),
    });
  } catch (error) {
    console.error('Poll usage error:', error);
    
    await prisma.jobRun.create({
      data: {
        jobName: 'poll-usage',
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
    });

    return NextResponse.json({ error: 'Failed to poll usage' }, { status: 500 });
  }
}
