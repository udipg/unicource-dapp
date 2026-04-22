import crypto from 'node:crypto';

export const createHash = (value: string): string =>
  crypto.createHash('sha256').update(value).digest('hex');
