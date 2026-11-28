import { z } from 'zod';

import { productConfig } from './product.config.js';

const portSchema = z.coerce.number().int().min(1).max(65_535);
const trustProxySchema = z.string().default('false').refine(
  (value) => value !== 'true' && (value === 'false' || /^\d+$/.test(value) || value.split(',').every((entry) => entry.trim().length > 0)),
  'TRUST_PROXY must be false, a hop count, or a comma-separated trusted proxy list; true is unsafe',
);

export const environmentSchema = z.object({
  APP_AUTHOR: z.string().min(1).default(productConfig.publisher),
  APP_NAME: z.string().min(1).default(productConfig.name),
  APP_TAGLINE: z.string().min(1).default(productConfig.tagline),
  API_PREFIX: z.string().regex(/^v\d+$/, 'API_PREFIX must use URI version format, for example v1'),
  CORS_ORIGINS: z.string(),
  DOCS_ENABLED: z.enum(['true', 'false']).optional(),
  HTTP_BODY_LIMIT: z.string().regex(/^\d+(?:kb|mb)$/i).default('1mb'),
  TRUST_PROXY: trustProxySchema,
  THROTTLE_GLOBAL_LIMIT: z.coerce.number().int().positive().default(100),
  THROTTLE_GLOBAL_TTL_MS: z.coerce.number().int().positive().default(60_000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: portSchema.default(3000),
});

export type Environment = Omit<z.infer<typeof environmentSchema>, 'DOCS_ENABLED'> & { DOCS_ENABLED: boolean };

export function validateEnvironment(config: Record<string, unknown>): Environment {
  const parsed = environmentSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data: Environment = {
    ...parsed.data,
    DOCS_ENABLED: parsed.data.DOCS_ENABLED === undefined
      ? parsed.data.NODE_ENV !== 'production'
      : parsed.data.DOCS_ENABLED === 'true',
  };
  if (data.NODE_ENV === 'production' && data.DOCS_ENABLED) {
    throw new Error('Invalid environment configuration: DOCS_ENABLED must be false in production');
  }
  return data;
}
