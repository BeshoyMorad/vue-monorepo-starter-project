import * as yup from 'yup';

export const viteEnvSchema = yup.object({
  VITE_API_BASE_URL: yup.string().required('VITE_API_BASE_URL is required'),
  VITE_APP_TITLE: yup.string().default('Vue Monorepo Application'),
  VITE_APP_ENV: yup
    .string()
    .oneOf(['development', 'staging', 'production', 'test'] as const)
    .default('development'),
  VITE_DEFAULT_LOCALE: yup
    .string()
    .oneOf(['en', 'ar'] as const)
    .default('en'),
  VITE_ENABLE_DEVTOOLS: yup
    .boolean()
    .transform((val) => String(val) === 'true')
    .default(false),
});

export type ViteEnv = yup.InferType<typeof viteEnvSchema>;

/**
 * Validates Vite environment variables against the schema.
 * Fails fast and logs formatted errors if any required variables are missing or invalid.
 */
export function validateViteEnv<T extends yup.ObjectShape = Record<never, never>>(
  rawEnv: Record<string, unknown> = (import.meta as unknown as { env: Record<string, unknown> })
    .env,
  customShape?: T
): ViteEnv & yup.InferType<ReturnType<typeof yup.object<T>>> {
  const schema = customShape ? viteEnvSchema.shape(customShape) : viteEnvSchema;

  try {
    return schema.validateSync(rawEnv, {
      abortEarly: false,
      stripUnknown: true,
    }) as ViteEnv & yup.InferType<ReturnType<typeof yup.object<T>>>;
  } catch (error) {
    if (!(error instanceof yup.ValidationError)) throw error;

    const formattedErrors = error.inner.map((err) => `  ✖ ${err.path}: ${err.message}`).join('\n');

    const banner = `\n==============================================================\n❌ [STARTUP CONFIG ERROR] Invalid or missing Environment Variables:\n${formattedErrors}\n==============================================================\n`;
    // eslint-disable-next-line no-console
    console.error(banner);
    throw new Error(
      `[EnvValidationFailed]: Ensure all required environment variables are set in your local .env file.\n${formattedErrors}`,
      { cause: error }
    );
  }
}
