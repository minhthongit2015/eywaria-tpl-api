import type { CreateItem, ItemResponse } from './schemas/item.schema.js';

/** What the service reports about itself when the Eywaria server asks. */
export interface ApiStatusSnapshot {
  status: 'ok';
  startedAt: string;
  uptimeSeconds: number;
}

/**
 * The catalogue capability, as its own branch of the core API.
 *
 * Split out rather than flattened onto the root: a service's API grows one
 * resource at a time, and a flat object of `findAllItems`/`findAllOrders`/…
 * stops being readable long before it stops compiling.
 *
 * The catalogue is not about a person, so nothing here names one. `create` is reached through the
 * Eywarian API, where the server attaches the verified caller; the REST surface only reads.
 */
export interface ApiItemsAPI {
  /** @eywariaEffect read */
  list(): Promise<ItemResponse[]>;
  /** @eywariaEffect read */
  get(id: string): Promise<ItemResponse>;
  create(data: CreateItem): Promise<ItemResponse>;
}

/**
 * Every transport-independent capability this service owns, as one contract.
 *
 * The Fastify routes reach product behaviour only through the exported
 * instance of this interface, and the Eywarian API exposes that same instance
 * under its `core` branch — so an HTTP caller and the Eywaria server run the
 * same code against the same database client.
 */
export interface ApiCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  getStatus(): ApiStatusSnapshot;
  items: ApiItemsAPI;
}
