export type RateLimitUpdate = {
  scope: string;
  limit?: number;
  remaining?: number;
  resetAt?: Date;
  raw?: Record<string, unknown>;
};

export type UsageUpdate = {
  tokensIn?: number;
  tokensOut?: number;
  model?: string;
  costUsdNano?: bigint;
  metadata?: Record<string, unknown>;
};

export interface ProviderAdapter {
  slug: string;
  buildAuthHeaders(secret: string): Record<string, string>;
  parseRateLimit(res: Response): RateLimitUpdate[];
  parseUsage?(res: Response, body: any): UsageUpdate | null;
  pollUsage?(args: { secret: string }): Promise<{
    creditsRemainingNano?: bigint;
    currency?: string;
    resetAt?: Date;
    raw?: any;
  }>;
}
