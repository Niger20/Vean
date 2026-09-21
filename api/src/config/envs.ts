import 'dotenv/config';
import { z } from 'zod';

const baseEnvSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  JWT_SEED: z.string().min(1, 'JWT_SEED es obligatoria'),

  STORAGE_DRIVER: z.enum(['r2', 'local']).default('r2'),
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET: z.string().optional(),
  R2_ENDPOINT: z.string().optional(),

  BG_REMOVER: z.enum(['rembg', 'removebg', 'photoroom']).default('rembg'),
  VISION_SERVICE_URL: z.string().default('http://localhost:8000'),

  RENDERER: z.enum(['flatlay', 'generative']).default('flatlay'),
  QUEUE_DRIVER: z.enum(['pgboss', 'bullmq']).default('pgboss'),

  // "*" permite cualquier origen (comodo en desarrollo). En produccion, una
  // lista separada por comas de los dominios permitidos, ej:
  // "https://vean.app,https://www.vean.app"
  CORS_ORIGIN: z.string().default('*'),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

const envSchema = baseEnvSchema.refine(
  (env) => env.STORAGE_DRIVER !== 'r2' || (env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET),
  { message: 'STORAGE_DRIVER=r2 requiere R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY y R2_BUCKET' },
);

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const { fieldErrors, formErrors } = parsed.error.flatten();
  console.error('Variables de entorno invalidas:', { ...fieldErrors, general: formErrors });
  process.exit(1);
}

export const envs = parsed.data;
