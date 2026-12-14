import { describe, expect, it, vi } from 'vitest';
import { apiCoreAPI, createApiCore } from '@eywaria-tpl-api/core';
import type { ItemService } from '@eywaria-tpl-api/core';

/** A stand-in for the Prisma-backed service, so the core API is testable without a database. */
const itemServiceDouble = () =>
  ({
    findAll: vi.fn().mockResolvedValue([]),
    findById: vi.fn().mockResolvedValue({ id: 'i1' }),
    create: vi.fn().mockResolvedValue({ id: 'i1' }),
  }) as unknown as ItemService;

describe('createApiCore', () => {
  it('should answer ping so a connected server can prove the service is alive', () => {
    expect(createApiCore({ itemService: itemServiceDouble() }).ping()).toBe('pong');
  });

  it('should report the start time it was built with and a non-negative uptime', () => {
    const core = createApiCore({
      startedAt: new Date('2026-01-01T00:00:00.000Z'),
      itemService: itemServiceDouble(),
    });

    const status = core.getStatus();

    expect(status.status).toBe('ok');
    expect(status.startedAt).toBe('2026-01-01T00:00:00.000Z');
    expect(status.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });

  it('should route every item call to the one service it holds, never a new one', async () => {
    const items = itemServiceDouble();
    const core = createApiCore({ itemService: items });

    await core.items.list();
    await core.items.get('i1');
    await core.items.create({ name: 'Widget', description: 'A small widget' });

    expect(items.findAll).toHaveBeenCalledOnce();
    expect(items.findById).toHaveBeenCalledWith('i1');
    expect(items.create).toHaveBeenCalledWith({ name: 'Widget', description: 'A small widget' });
  });

  /**
   * The wire test.
   *
   * The Eywarian API publishes this tree, and LiteRPC serialises it with
   * `JSON.stringify`, which walks own enumerable properties only. A capability
   * living on a prototype - which is what a class gives you - reaches a remote
   * peer as nothing at all, and the first call fails as "not a function".
   */
  it('publishes every capability as an own enumerable property, so it survives LiteRPC', () => {
    const captured: string[] = [];
    JSON.stringify(apiCoreAPI, function replacer(key, value: unknown) {
      if (typeof value === 'function') {
        captured.push(key);
        return { callback: key };
      }
      return value;
    });

    for (const capability of ['ping', 'getStatus', 'list', 'get', 'create']) {
      expect(captured).toContain(capability);
    }
  });
});
