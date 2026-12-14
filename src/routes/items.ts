import { FastifyPluginAsync } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { apiCoreAPI, itemParamsSchema, itemResponseSchema } from '@eywaria-tpl-api/core';

// The catalogue is public and read-only here: no credential, no write. A write is made through the
// Eywarian API (`apiCoreAPI.items.create`), where the server attaches the verified caller.
export const itemRoutes: FastifyPluginAsync = async (app) => {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get('/', {
    schema: {
      response: { 200: itemResponseSchema.array() },
    },
    handler: async () => {
      return apiCoreAPI.items.list();
    },
  });

  server.get('/:id', {
    schema: {
      params: itemParamsSchema,
      response: { 200: itemResponseSchema },
    },
    handler: async (request) => {
      return apiCoreAPI.items.get(request.params.id);
    },
  });
};
