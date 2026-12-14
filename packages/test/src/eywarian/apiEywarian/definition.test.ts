import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { apiCoreAPI } from '@eywaria-tpl-api/core';
import {
  apiEywarianAPI,
  apiEywarianDef,
  apiEywarianRuntimeSummary,
} from '@eywaria-tpl-api/eywarian';

describe('apiEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(apiEywarianDef.id).toBe(eywarianId(apiEywarianRuntimeSummary.id));
    expect(apiEywarianDef.info.name).toBeTruthy();
    expect(apiEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(apiEywarianDef.api).toBe(apiEywarianAPI);
    expect(apiEywarianAPI.core.ping()).toBe('pong');
  });

  it('should report the same status the HTTP health route serves', () => {
    expect(apiEywarianAPI.core.getStatus().startedAt).toBe(apiCoreAPI.getStatus().startedAt);
  });
});
