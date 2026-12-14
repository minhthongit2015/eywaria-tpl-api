import type { AppLifecycle } from '@eywaria-libs/eywarian-vite/dev-mode';
import { bootstrapEywariaClient, type StandaloneEywarianConnection } from '@eywaria-tpl-api/client';
import { apiEywarianDef } from '@eywaria-tpl-api/eywarian';
import { buildApp } from './app.js';

/** The service as something that can be started and stopped: HTTP, then the registration. */
export class ApiService implements AppLifecycle {
  private http: Awaited<ReturnType<typeof buildApp>> | undefined;
  private client: Promise<StandaloneEywarianConnection | undefined> | undefined;
  /**
   * Cancels the connection being opened: aborted by `stop`, it ends a first connect still waiting
   * for a server that is not up, which would otherwise keep the process alive for as long
   * as the server stays down.
   */
  private opening: AbortController | undefined;

  async start(): Promise<void> {
    const http = await buildApp();
    this.http = http;

    const port = parseInt(process.env.PORT ?? '4310', 10);
    const host = process.env.HOST ?? '0.0.0.0';

    await http.listen({ port, host });
    console.log(`Server running at http://${host}:${port}`);
    console.log(`Swagger docs at http://${host}:${port}/docs`);

    /**
     * Registering with Eywaria is what makes this service addressable by the
     * platform. It runs after `listen` and its failure is logged rather than
     * fatal: a service that cannot reach Eywaria must still serve HTTP.
     */
    const opening = new AbortController();
    this.opening = opening;
    this.client = bootstrapEywariaClient(apiEywarianDef, { signal: opening.signal }).catch(
      (error: unknown) => {
        // Ended by `stop` - nothing went wrong, so there is nothing to report.
        if (opening.signal.aborted) return undefined;
        http.log.warn({ err: error }, 'running without an Eywaria connection');
        return undefined;
      },
    );
  }

  async stop(): Promise<void> {
    this.opening?.abort(new Error('the API service is stopping'));
    this.opening = undefined;
    const client = await this.client;
    this.client = undefined;
    await client?.dispose();
    await this.http?.close();
    this.http = undefined;
  }
}
