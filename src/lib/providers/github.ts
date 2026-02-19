import type { ProviderAdapter } from './types';

export const githubAdapter: ProviderAdapter = {
  slug: 'github',

  buildAuthHeaders(secret) {
    return {
      Authorization: `Bearer ${secret}`,
      'X-GitHub-Api-Version': '2022-11-28',
    };
  },

  parseRateLimit(res) {
    const limit = res.headers.get('x-ratelimit-limit');
    const remaining = res.headers.get('x-ratelimit-remaining');
    const reset = res.headers.get('x-ratelimit-reset');

    if (!limit && !remaining && !reset) return [];

    return [
      {
        scope: res.headers.get('x-ratelimit-resource') ?? 'core',
        limit: limit ? Number(limit) : undefined,
        remaining: remaining ? Number(remaining) : undefined,
        resetAt: reset ? new Date(Number(reset) * 1000) : undefined,
        raw: {
          used: res.headers.get('x-ratelimit-used'),
        },
      },
    ];
  },
};
