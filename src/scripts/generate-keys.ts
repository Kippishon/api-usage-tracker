import crypto from 'crypto';

function generateKey(): { encryption: string; hmac: string } {
  return {
    encryption: crypto.randomBytes(32).toString('base64'),
    hmac: crypto.randomBytes(32).toString('base64'),
  };
}

const keys = generateKey();

console.log('Add these to your .env file:\n');
console.log(`APP_ENCRYPTION_KEY_BASE64="${keys.encryption}"`);
console.log(`APP_HMAC_KEY_BASE64="${keys.hmac}"`);
