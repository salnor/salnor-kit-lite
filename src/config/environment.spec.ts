import { describe, expect, it } from 'vitest';
import { validateEnvironment } from './environment.js';

describe('TRUST_PROXY', () => {
  const base = { API_PREFIX: 'v1', CORS_ORIGINS: '' };
  it.each(['true', '0.0.0.0/0', '::/0', '0.0.0.0', '::', '6'])('rejects unsafe value %s', (value) => {
    expect(() => validateEnvironment({ ...base, TRUST_PROXY: value })).toThrow('TRUST_PROXY');
  });
  it('accepts an explicit bounded hop count', () => {
    expect(validateEnvironment({ ...base, TRUST_PROXY: '1' }).TRUST_PROXY).toBe('1');
  });
});
