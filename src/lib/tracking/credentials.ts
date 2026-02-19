'use server';

import { prisma } from '@/lib/prisma';
import { decryptSecret } from '@/lib/crypto/secrets';

export async function getActiveApiKey(serviceAccountId: string): Promise<string> {
  const cred = await prisma.apiCredential.findFirst({
    where: {
      serviceAccountId,
      kind: 'API_KEY',
      isActive: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  
  if (!cred) throw new Error('No active API key credential found');
  return decryptSecret(cred.encryptedValue);
}
