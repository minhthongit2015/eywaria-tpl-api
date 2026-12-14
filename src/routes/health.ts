import { FastifyPluginAsync } from 'fastify';
import { apiCoreAPI } from '@eywaria-tpl-api/core';

// The status the route serves is the core API's, not a second one assembled here:
// an HTTP health check and an Eywaria status read must never disagree.
export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get('/health', async () => apiCoreAPI.getStatus());
};
