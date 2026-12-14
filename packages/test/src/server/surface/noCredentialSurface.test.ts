import { describe, it, expect } from 'vitest';
import { buildApp } from '@eywaria-tpl-api/server/app';

/**
 * The REST surface is for what is not about a person: it has no login, no token and no people
 * routes, and nothing on it writes. A person reaches this service through the Eywarian API, where
 * the server attaches the verified caller (`currentCaller()`).
 */
describe('REST surface', () => {
  it.each([
    ['POST', '/api/auth/login'],
    ['GET', '/api/users'],
    ['POST', '/api/users'],
    ['POST', '/api/items'],
  ])('should not serve %s %s', async (method, url) => {
    const app = await buildApp();
    const response = await app.inject({ method: method as 'GET' | 'POST', url });
    expect(response.statusCode).toBe(404);
    await app.close();
  });
});
