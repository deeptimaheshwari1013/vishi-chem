import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),

  // Database (optional during Milestone 1 UI shell; required when DB routes execute)
  DATABASE_URL: z.string().min(1).optional(),

  // Authentication
  SESSION_SECRET: z.string().min(32).optional(),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(14),

  // AI Tutor (Milestone 7 — strictly server-side)
  AI_PROVIDER: z.enum(["gemini", "openai", "anthropic"]).default("gemini"),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_MODEL: z.string().min(1).default("gemini-2.5-flash"),
  AI_DAILY_MESSAGE_LIMIT: z.coerce.number().int().min(1).max(500).default(30),
  AI_DAILY_TOKEN_LIMIT: z.coerce.number().int().min(1000).max(500000).default(60000),

  // Rate limiting
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),

  // Asset storage
  STORAGE_ADAPTER: z.enum(["local", "s3"]).default("local"),
  LOCAL_UPLOAD_DIR: z.string().default("./uploads"),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ENDPOINT: z.string().url().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_BASE_URL: z.string().url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Parses and caches validated server environment variables.
 * Throws descriptive errors on malformed configuration so secrets
 * or invalid URLs fail fast rather than silently degrading security.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must only be called on the server.");
  }
  if (cachedEnv) return cachedEnv;

  const normalized = Object.fromEntries(
    Object.entries(process.env).map(([k, v]) => [k, v === "" ? undefined : v]),
  );

  const parsed = serverEnvSchema.safeParse(normalized);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${details}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

/** Reports which backend capabilities are configured without exposing secrets. */
export function getCapabilityStatus() {
  const env = getServerEnv();
  return {
    databaseConfigured: Boolean(env.DATABASE_URL),
    authSecretConfigured: Boolean(env.SESSION_SECRET),
    aiConfigured: Boolean(env.GEMINI_API_KEY),
    redisRateLimitConfigured: Boolean(
      env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN,
    ),
    storageAdapter: env.STORAGE_ADAPTER,
  };
}
