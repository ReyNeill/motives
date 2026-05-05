import { z } from "zod";

const envSchema = z.object({
  CLAIMSORTED_BASE_URL: z
    .string()
    .url()
    .default("https://claimsorted-interview-sms-2bsjzh6yha-nw.a.run.app"),
  CLAIMSORTED_SMS_API_KEY: z.string().min(10).optional(),
});

export type Env = z.infer<typeof envSchema>;

function readEnv(): Env {
  const parsed = envSchema.safeParse({
    CLAIMSORTED_BASE_URL: process.env.CLAIMSORTED_BASE_URL,
    CLAIMSORTED_SMS_API_KEY: process.env.CLAIMSORTED_SMS_API_KEY,
  });

  if (!parsed.success) {
    const formatted = parsed.error.flatten().fieldErrors;
    throw new Error(
      `Invalid environment variables: ${JSON.stringify(formatted)}`,
    );
  }

  return parsed.data;
}

let cachedEnv: Env | undefined;

export function env(): Env {
  if (!cachedEnv) {
    cachedEnv = readEnv();
  }
  return cachedEnv;
}

export function requireSmsApiKey(): string {
  const key = env().CLAIMSORTED_SMS_API_KEY;
  if (!key) {
    throw new Error(
      "CLAIMSORTED_SMS_API_KEY is not set. Add it to your environment to send SMS.",
    );
  }
  return key;
}
