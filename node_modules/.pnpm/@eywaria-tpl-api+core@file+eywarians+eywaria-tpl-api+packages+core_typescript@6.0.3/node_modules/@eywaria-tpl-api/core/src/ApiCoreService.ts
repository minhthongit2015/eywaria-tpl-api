import { ItemService } from './services/item.service.js';
import type { ApiCoreAPI, ApiStatusSnapshot, ApiItemsAPI } from './ApiCoreAPI.js';

export interface ApiCoreOptions {
  readonly startedAt?: Date;
  readonly itemService?: ItemService;
}

/**
 * Builds this service's product behaviour as a plain object of functions.
 *
 * A factory rather than a class, and that is a wire requirement rather than a
 * style choice: the Eywarian API proxy publishes this tree, LiteRPC serialises
 * it with `JSON.stringify`, and `JSON.stringify` walks own enumerable properties
 * only. A class puts its methods on the prototype, so the same object that works
 * in process reaches a remote peer with no methods at all - and the failure
 * lands at the caller as "not a function", far from the file that caused it.
 *
 * The single `ItemService` - and therefore the single Prisma client - is held in
 * the closure. Constructing one per route registration opened a new connection
 * pool every time the app was built, which is why the routes go through this.
 */
export function createApiCore(options: ApiCoreOptions = {}): ApiCoreAPI {
  const startedAt = options.startedAt ?? new Date();
  const itemService = options.itemService ?? new ItemService();

  const items: ApiItemsAPI = {
    list: () => itemService.findAll(),
    get: (id) => itemService.findById(id),
    create: (data) => itemService.create(data),
  };

  return {
    ping(): string {
      return 'pong';
    },

    getStatus(): ApiStatusSnapshot {
      return {
        status: 'ok',
        startedAt: startedAt.toISOString(),
        uptimeSeconds: Math.max(0, (Date.now() - startedAt.getTime()) / 1000),
      };
    },

    items,
  };
}

/**
 * The one instance the whole service shares. A second one would mean a second
 * Prisma connection pool, and a status snapshot with a different start time
 * from the process that is actually running.
 */
export const apiCoreAPI: ApiCoreAPI = createApiCore();
