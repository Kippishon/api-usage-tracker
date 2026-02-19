import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding providers and sample data...');

  // Create providers
  const providers = await Promise.all([
    prisma.provider.upsert({
      where: { slug: 'github' },
      update: {},
      create: {
        slug: 'github',
        name: 'GitHub',
        category: 'FREE',
        docsUrl: 'https://docs.github.com/en/rest',
        dashboardUrl: 'https://github.com/settings/tokens',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: false,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'groq' },
      update: {},
      create: {
        slug: 'groq',
        name: 'Groq',
        category: 'FREE',
        docsUrl: 'https://console.groq.com/docs',
        dashboardUrl: 'https://console.groq.com/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: true,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'gemini' },
      update: {},
      create: {
        slug: 'gemini',
        name: 'Google Gemini',
        category: 'FREE',
        docsUrl: 'https://ai.google.dev/docs',
        dashboardUrl: 'https://ai.google.dev/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: true,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'moonshot' },
      update: {},
      create: {
        slug: 'moonshot',
        name: 'Moonshot (Kimi)',
        category: 'PAID',
        docsUrl: 'https://platform.moonshot.cn/docs',
        dashboardUrl: 'https://platform.moonshot.cn/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: true,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'openrouter' },
      update: {},
      create: {
        slug: 'openrouter',
        name: 'OpenRouter',
        category: 'FREE',
        docsUrl: 'https://openrouter.ai/docs',
        dashboardUrl: 'https://openrouter.ai/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: true,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'claude' },
      update: {},
      create: {
        slug: 'claude',
        name: 'Claude Code',
        category: 'PAID',
        docsUrl: 'https://docs.anthropic.com/',
        dashboardUrl: 'https://console.anthropic.com/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: true,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'cursor' },
      update: {},
      create: {
        slug: 'cursor',
        name: 'Cursor',
        category: 'PAID',
        docsUrl: 'https://cursor.com/docs',
        dashboardUrl: 'https://cursor.com/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: false,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'nvidia' },
      update: {},
      create: {
        slug: 'nvidia',
        name: 'NVIDIA NIM',
        category: 'FREE',
        docsUrl: 'https://docs.nvidia.com/nim/',
        dashboardUrl: 'https://build.nvidia.com/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: false,
      },
    }),
    prisma.provider.upsert({
      where: { slug: 'whoop' },
      update: {},
      create: {
        slug: 'whoop',
        name: 'WHOOP',
        category: 'FREE',
        docsUrl: 'https://developer.whoop.com/docs',
        dashboardUrl: 'https://developer.whoop.com/',
        supportsRateLimitHeaders: true,
        supportsUsagePolling: false,
      },
    }),
  ]);

  console.log(`Created ${providers.length} providers`);

  // Create default user
  const user = await prisma.user.upsert({
    where: { email: 'admin@localhost' },
    update: {},
    create: {
      email: 'admin@localhost',
      name: 'Admin',
    },
  });

  console.log(`Created user: ${user.email}`);

  // Create sample service accounts (without real credentials)
  const sampleAccounts = [
    { provider: 'github', label: 'GitHub Personal', category: 'FREE' },
    { provider: 'groq', label: 'Groq Free', category: 'FREE' },
    { provider: 'gemini', label: 'Gemini Student', category: 'FREE' },
    { provider: 'moonshot', label: 'Moonshot Paid', category: 'PAID' },
    { provider: 'openrouter', label: 'OpenRouter Free', category: 'FREE' },
    { provider: 'claude', label: 'Claude Code', category: 'PAID' },
    { provider: 'cursor', label: 'Cursor Cloud', category: 'PAID' },
  ];

  for (const sample of sampleAccounts) {
    const provider = providers.find((p) => p.slug === sample.provider);
    if (!provider) continue;

    const existing = await prisma.serviceAccount.findFirst({
      where: { userId: user.id, providerId: provider.id, label: sample.label },
    });

    if (!existing) {
      await prisma.serviceAccount.create({
        data: {
          userId: user.id,
          providerId: provider.id,
          label: sample.label,
          authType: 'API_KEY',
          isActive: false,
          note: 'Sample account - add your API key to activate',
        },
      });
    }
  }

  console.log('Created sample service accounts');
  console.log('Seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
