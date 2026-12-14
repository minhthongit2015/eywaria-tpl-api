import { describe, it, expect } from 'vitest';
import { buildApp } from '@eywaria-tpl-api/server/app';

describe('health route', () => {
  it('should return ok status', async () => {
    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/api/health' });
    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.status).toBe('ok');
    await app.close();
  });
});
