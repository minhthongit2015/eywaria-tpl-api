// Public barrel for the core domain layer. Runtime adapters (e.g. the
// `@eywaria-tpl-api/server` package) import everything they need from here
// instead of reaching into internal file paths.

export { ItemService } from './services/item.service.js';

export { NotFoundError } from './errors.js';

export {
  createItemSchema,
  itemResponseSchema,
  itemParamsSchema,
  type CreateItem,
  type ItemResponse,
} from './schemas/item.schema.js';

export type { ApiCoreAPI, ApiStatusSnapshot, ApiItemsAPI } from './ApiCoreAPI.js';
export { createApiCore, apiCoreAPI, type ApiCoreOptions } from './ApiCoreService.js';
export * from './notes/index.js';
