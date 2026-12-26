import crypto from 'crypto';

export function generateTranId() {
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `KH_${Date.now()}_${random}`;
}
