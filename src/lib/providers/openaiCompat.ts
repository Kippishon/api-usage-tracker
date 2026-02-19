import type { ProviderAdapter } from './types';

export const openaiCompatAdapter: ProviderAdapter = {
  slug: 'openai-compat',

  buildAuthHeaders(secret) {
    return { Authorization: `Bearer ${secret}` };
  },

  parseRateLimit(res) {
    const reset = res.headers.get('x-ratelimit-reset');
    const remaining = res.headers.get('x-ratelimit-remaining');
    const limit = res.headers.get('x-ratelimit-limit');

    return [
      {
        scope: 'global',
        limit: limit ? Number(limit) : undefined,
        remaining: remaining ? Number(remaining) : undefined,
        resetAt: reset ? new Date(reset) : undefined,
        raw: {
          retryAfter: res.headers.get('retry-after'),
        },
      },
    ];
  },

  parseUsage(_res, body) {
    const usage = body?.usage;
    if (!usage) return null;

    const tokensIn = usage.prompt_tokens ?? usage.input_tokens;
    const tokensOut = usage.completion_tokens ?? usage.output_tokens;

    return {
      tokensIn: typeof tokensIn === 'number' ? tokensIn : undefined,
      tokensOut: typeof tokensOut === 'number' ? tokensOut : undefined,
      model: typeof body?.model === 'string' ? body.model : undefined,
      metadata: { providerUsage: usage },
    };
  },
};
