import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["dev", "production", "test"]).default("dev"),
  PORT: z.coerce.number().int().positive().default(3003),

  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(5432),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),

  // JUNTO SE FAZ
  JSF_API_URL: z.string().url(),
  JSF_API_TOKEN: z.string().min(1),

  // Gateway
  PAYMENT_GATEWAY: z.enum(["juntosefaz", "mock"]).default("juntosefaz"),

  // Front
  FRONT_URL: z.url().default("http://localhost:3000"),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Variaveis de ambiente inválidas:\n");
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;
