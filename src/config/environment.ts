import { z } from 'zod';

import { productConfig } from './product.config.js';

const portSchema = z.coerce.number().int().min(1).max(65_535);

export const environmentSchema = z.object({
  APP_AUTHOR: z.string().min(1).default(productConfig.publisher),
  APP_NAME: z.string().min(1).default(productConfig.name),
  APP_TAGLINE: z.string().min(1).default(productConfig.tagline),
  API_PREFIX: z.string().regex(/^v\d+$/, 'API_PREFIX must use URI version format, for example v1'),
  CORS_ORIGINS: z.string(),
  DOCS_ENABLED: z.enum(['true', 'false']).default('true').transform((value) => value === 'true'),
  HTTP_BODY_LIMIT: z.string().regex(/^\d+(?:kb|mb)$/i).default('1mb'),
  THROTTLE_GLOBAL_LIMIT: z.coerce.number().int().positive().default(100),
  THROTTLE_GLOBAL_TTL_MS: z.coerce.number().int().positive().default(60_000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: portSchema.default(3000),
});

export type Environment = z.infer<typeof environmentSchema>;

export function validateEnvironment(config: Record<string, unknown>): Environment {
  const parsed = environmentSchema.safeParse(config);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return parsed.data;
}
