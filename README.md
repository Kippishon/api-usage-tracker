# API Usage Tracker

A Next.js application to track API usage across multiple providers - both free tier limits and paid service costs.

## Features

- **Dashboard Overview**: See total spend today/week/month and account status at a glance
- **Free Tier Tracking**: Monitor rate limits, remaining quotas, and reset times
- **Paid Service Tracking**: Track costs and credits for paid APIs
- **Alert Rules**: Set up alerts for rate limits, spending thresholds, etc.
- **Multi-Provider Support**: GitHub, Groq, Gemini, Moonshot, OpenRouter, Claude, Cursor, NVIDIA, WHOOP

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Prisma + SQLite
- Tailwind CSS
- Server Actions

## Quick Start

### 1. Generate encryption keys

```bash
npx tsx src/scripts/generate-keys.ts
```

Add the output to your `.env` file.

### 2. Setup database

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

### 3. Run the app

```bash
npm run dev
```

Open http://localhost:3000

## Configuration

### Environment Variables

```env
DATABASE_URL="file:./dev.db"
APP_ENCRYPTION_KEY_BASE64="your-32-byte-base64-key"
APP_HMAC_KEY_BASE64="your-32-byte-base64-key"
CRON_TOKEN="secure-token-for-cron-jobs"
```

### Adding API Keys

1. Go to the Accounts page
2. Click "Add Account" (or use the seeded sample accounts)
3. Enter your API key - it will be encrypted at rest

### Setting Up Cron Jobs

To poll usage data from providers that support it:

```bash
# Via curl
curl "http://localhost:3000/api/cron/poll-usage?token=YOUR_CRON_TOKEN"

# Or set up a cron job (every 15 minutes)
*/15 * * * * curl "http://localhost:3000/api/cron/poll-usage?token=YOUR_CRON_TOKEN"
```

## Architecture

- **Passive Tracking**: Every API request goes through `trackedFetch()` which records usage and rate limits
- **Active Polling**: Cron job polls provider usage endpoints when available
- **Aggregated Data**: Usage is rolled up into minute/day/month buckets for fast dashboard queries
- **Encrypted Storage**: API keys are encrypted with AES-256-GCM at rest

## API Endpoints

- `GET /api/dashboard/summary` - Dashboard overview data
- `GET /api/accounts?accountId=xxx` - Account details with history
- `GET /api/alerts` - Active alerts and recent triggers
- `GET /api/cron/poll-usage?token=xxx` - Poll usage from providers

## Security

- API keys are encrypted at rest using AES-256-GCM
- HMAC hashes are used for deduplication without revealing secrets
- All secret handling is server-only
- Cron endpoints require a token

## Adding New Providers

1. Add provider to `prisma/schema.prisma` via seed script
2. Create adapter in `src/lib/providers/yourProvider.ts`
3. Export adapter in `src/lib/providers/index.ts`

## License

MIT
