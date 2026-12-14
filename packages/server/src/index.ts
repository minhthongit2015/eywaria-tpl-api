import 'dotenv/config';
import { ApiService } from './ApiService.js';

async function main(): Promise<void> {
  const app = new ApiService();

  // From source (`pnpm dev`): Ctrl+C and signals clean up, Ctrl+R restarts. The import is dynamic
  // so the bundle never carries development tooling.
  if (new URL('.', import.meta.url).pathname.endsWith('/src/')) {
    const { runInDevelopment } = await import('@eywaria-libs/eywarian-vite/dev-mode');
    runInDevelopment(app, { name: 'api', hot: Reflect.get(import.meta, 'hot') });
    return;
  }

  await app.start();
  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`[api] received ${signal}, shutting down`);
    void app.stop().finally(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
