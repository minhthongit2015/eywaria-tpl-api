import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { healthRoutes } from './routes/health.js';
import { itemRoutes } from './routes/items.js';
import { NotFoundError } from '@eywaria-tpl-api/core';

export async function buildApp() {
  const app = Fastify({ logger: true });

  // Zod type provider
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Map domain errors to proper HTTP responses instead of leaking 500s.
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof NotFoundError) {
      return reply
        .status(404)
        .send({ statusCode: 404, error: 'Not Found', message: error.message });
    }
    return reply.send(error);
  });

  // Plugins
  await app.register(cors, { origin: true });
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Web API Template',
        version: '1.0.0',
        description: 'REST API built with Fastify + Zod',
      },
    },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  // Routes
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(itemRoutes, { prefix: '/api/items' });

  return app;
}
