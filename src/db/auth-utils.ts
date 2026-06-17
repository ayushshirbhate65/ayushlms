import crypto from 'crypto';

const COOKIE_SECRET = process.env.COOKIE_SECRET || "nexus_super_secret_key_2026_lms";
const PASSWORD_SALT = process.env.PASSWORD_SALT || "nexus_default_salt_key_9918";

/**
 * Hash a password using SHA-256 and a constant salt.
 */
export function hashPassword(password: string): string {
  return crypto.createHmac('sha256', PASSWORD_SALT).update(password).digest('hex');
}

/**
 * Create a signed session token: "userId.signature"
 */
export function signSessionToken(userId: string): string {
  const signature = crypto.createHmac('sha256', COOKIE_SECRET).update(userId).digest('hex');
  return `${userId}.${signature}`;
}

/**
 * Verify a signed session token. Returns the userId if valid, or null.
 */
export function verifySessionToken(token: string): string | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  
  const [userId, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', COOKIE_SECRET).update(userId).digest('hex');
  
  if (signature === expectedSignature) {
    return userId;
  }
  return null;
}
