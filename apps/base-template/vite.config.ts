import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { generateLocaleTypes } from './scripts/generate-locale-types.ts';

const getManualChunks = (id: string): string | undefined => {
  const localeMatch = id.match(/[/\\]locales[/\\](en|ar)[/\\]/);
  if (localeMatch) return `locale-${localeMatch[1]}`;

  if (!id.includes('node_modules')) return;

  if (
    id.includes('/vue/') ||
    id.includes('/@vue/') ||
    id.includes('/pinia/') ||
    id.includes('/pinia-plugin-persistedstate/') ||
    id.includes('/vue-router/')
  ) {
    return 'vendor-vue';
  }
  if (id.includes('/reka-ui/') || id.includes('/@internationalized/date/')) {
    return 'vendor-reka';
  }
  if (id.includes('/@tanstack/')) {
    return 'vendor-tanstack';
  }
  // if (id.includes('/@unovis/')) {
  //   return 'vendor-unovis';
  // }
  // if (id.includes('/firebase/') || id.includes('/@firebase/')) {
  //   return 'vendor-firebase';
  // }
  if (id.includes('/vee-validate/') || id.includes('/@vee-validate/') || id.includes('/yup/')) {
    return 'vendor-form';
  }
};

/** Keeps `MessageSchema` in sync as English locale files are added or removed. */
const localeTypesPlugin = (): Plugin => ({
  name: 'locale-types',
  buildStart() {
    generateLocaleTypes();
  },
  configureServer(server) {
    const sync = (file: string) => {
      if (/[/\\]locales[/\\]en[/\\][^/\\]+\.json$/.test(file)) generateLocaleTypes();
    };
    server.watcher.on('add', sync).on('unlink', sync);
  },
});

/** `pnpm analyze` sets ANALYZE: the build then writes and opens a treemap of the bundle (stats.html). */
const analyzePlugins = (): Plugin[] =>
  process.env.ANALYZE
    ? [
        visualizer({
          filename: 'stats.html',
          gzipSize: true,
          brotliSize: true,
          open: true,
        }) as Plugin,
      ]
    : [];

export default defineConfig(() => {
  // const env = loadEnv(mode, process.cwd(), '');

  return {
    // server: {
    //   watch: {
    //     usePolling: true,
    //   },
    //   host: !!env.APP_HOST || true,
    //   strictPort: true,
    //   port: Number(env.APP_PORT) || 3000,
    // },

    build: {
      outDir: 'dist',
      target: 'esnext',
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        checks: {
          invalidAnnotation: false,
          pluginTimings: false,
        },
        output: {
          assetFileNames: 'project_assets/[name]-[hash][extname]',
          chunkFileNames: 'project_assets/[name]-[hash].js',
          entryFileNames: 'project_assets/[name]-[hash].js',
          manualChunks: getManualChunks,
        },
      },
    },

    server: {
      port: 3000,
      strictPort: false,
    },

    plugins: [localeTypesPlugin(), vue(), tailwindcss(), ...analyzePlugins()],

    resolve: {
      alias: {
        '@workspace/ui/styles': fileURLToPath(
          new URL('../../packages/ui/src/css/index.css', import.meta.url)
        ),
        '@workspace/ui': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)),
        '@workspace/core': fileURLToPath(new URL('../../packages/core/src', import.meta.url)),
        '@workspace/locales': fileURLToPath(new URL('../../packages/locales/src', import.meta.url)),
        '@/tests': fileURLToPath(new URL('./tests', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});
