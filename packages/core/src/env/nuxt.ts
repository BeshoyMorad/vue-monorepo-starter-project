import * as yup from 'yup';

export const nuxtEnvSchema = yup.object({
  NUXT_PUBLIC_API_BASE_URL: yup.string().default('https://api.example.com'),
  NODE_ENV: yup
    .string()
    .oneOf(['development', 'staging', 'production', 'test'] as const)
    .default('development'),
});

export type NuxtEnv = yup.InferType<typeof nuxtEnvSchema>;

/**
 * Validates Nuxt environment variables (process.env) at startup.
 */
export function validateNuxtEnv(
  rawEnv: Record<string, unknown> = ((
    globalThis as unknown as { process?: { env?: Record<string, unknown> } }
  ).process?.env ?? {}) as Record<string, unknown>
): NuxtEnv {
  try {
    return nuxtEnvSchema.validateSync(rawEnv, {
      abortEarly: false,
      stripUnknown: true,
    });
  } catch (error) {
    if (!(error instanceof yup.ValidationError)) throw error;

    const formattedErrors = error.inner.map((err) => `  ✖ ${err.path}: ${err.message}`).join('\n');

    const banner = `\n==============================================================\n❌ [STARTUP CONFIG ERROR] Invalid or missing Nuxt Environment Variables:\n${formattedErrors}\n==============================================================\n`;
    // eslint-disable-next-line no-console
    console.error(banner);
    throw new Error(
      `[EnvValidationFailed]: Ensure all required environment variables are set in your local .env file.\n${formattedErrors}`,
      { cause: error }
    );
  }
}
