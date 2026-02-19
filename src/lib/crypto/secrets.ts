import crypto from 'crypto';

const ENC_KEY_B64 = process.env.APP_ENCRYPTION_KEY_BASE64;
const HMAC_KEY_B64 = process.env.APP_HMAC_KEY_BASE64;

if (!ENC_KEY_B64 || !HMAC_KEY_B64) {
  throw new Error('Missing APP_ENCRYPTION_KEY_BASE64 or APP_HMAC_KEY_BASE64');
}

const ENC_KEY = Buffer.from(ENC_KEY_B64, 'base64');
const HMAC_KEY = Buffer.from(HMAC_KEY_B64, 'base64');

if (ENC_KEY.length !== 32 || HMAC_KEY.length !== 32) {
  throw new Error('Encryption keys must be 32 bytes (256 bits)');
}

const VERSION = 'v1';

export function secretHmac(value: string): string {
  return crypto.createHmac('sha256', HMAC_KEY).update(value).digest('hex');
}

export function encryptSecret(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEY, iv);

  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    VERSION,
    iv.toString('base64'),
    ciphertext.toString('base64'),
    tag.toString('base64'),
  ].join(':');
}

export function decryptSecret(payload: string): string {
  const [version, ivB64, ctB64, tagB64] = payload.split(':');
  if (version !== VERSION) throw new Error(`Unsupported secret version: ${version}`);

  const iv = Buffer.from(ivB64, 'base64');
  const ciphertext = Buffer.from(ctB64, 'base64');
  const tag = Buffer.from(tagB64, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', ENC_KEY, iv);
  decipher.setAuthTag(tag);

  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString('utf8');
}

export function maskSecret(s: string): string {
  if (s.length <= 8) return '********';
  return `${s.slice(0, 3)}...${s.slice(-4)}`;
}

export function generateKey(): { encryption: string; hmac: string } {
  return {
    encryption: crypto.randomBytes(32).toString('base64'),
    hmac: crypto.randomBytes(32).toString('base64'),
  };
}
