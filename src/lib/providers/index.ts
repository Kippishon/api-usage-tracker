import { githubAdapter } from './github';
import { openaiCompatAdapter } from './openaiCompat';
import type { ProviderAdapter } from './types';

export const adaptersByProviderSlug: Record<string, ProviderAdapter> = {
  github: githubAdapter,
  'openai-compat': openaiCompatAdapter,
  groq: openaiCompatAdapter,
  moonshot: openaiCompatAdapter,
  openrouter: openaiCompatAdapter,
  gemini: openaiCompatAdapter,
  nvidia: openaiCompatAdapter,
  cursor: openaiCompatAdapter,
  claude: openaiCompatAdapter,
};

export * from './types';
