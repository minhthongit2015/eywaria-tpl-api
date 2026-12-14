import { defineEywarian } from '@eywaria/eywarian-core';
import { apiEywarianAPI, type ApiEywarianAPI } from './ApiEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './apiEywarianEcosystem.js';

export interface ApiEywarianPrivateFields {
  templateId: string;
}

export const apiEywarianRuntimeSummary = {
  id: 'eywaria-tpl-api',
  name: 'Web API Service',
  description: 'Fastify REST service exposed to the Eywaria ecosystem through its core API.',
} as const;

export const apiEywarianDef = defineEywarian<ApiEywarianPrivateFields, ApiEywarianAPI>({
  id: apiEywarianRuntimeSummary.id,
  info: {
    name: apiEywarianRuntimeSummary.name,
    description: apiEywarianRuntimeSummary.description,
  },
  privateFields: {
    templateId: apiEywarianRuntimeSummary.id,
  },
  api: apiEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('apiEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${apiEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
