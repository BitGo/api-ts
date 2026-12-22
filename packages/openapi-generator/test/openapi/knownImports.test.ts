import { testCase } from './testHarness';

const ROUTE_WITH_SCHEMA_WITH_DEFAULT_METADATA = `
import * as t from 'io-ts';
import * as h from '@api-ts/io-ts-http';
import { DateFromNumber } from 'io-ts-types';

export const route = h.httpRoute({
  path: '/foo',
  method: 'GET',
  request: h.httpRequest({
    query: {
      ipRestrict: t.boolean
    },
  }),
  response: {
    200: {
      test: DateFromNumber
    }
  },
});
`;

testCase(
  'route with schema with default metadata',
  ROUTE_WITH_SCHEMA_WITH_DEFAULT_METADATA,
  {
    openapi: '3.0.3',
    info: {
      title: 'Test',
      version: '1.0.0',
    },
    paths: {
      '/foo': {
        get: {
          parameters: [
            {
              in: 'query',
              name: 'ipRestrict',
              required: true,
              schema: {
                type: 'boolean',
              },
            },
          ],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      test: {
                        type: 'number',
                        format: 'number',
                        title: 'Unix Time (milliseconds)',
                        description: 'Number of milliseconds since the Unix epoch',
                      },
                    },
                    required: ['test'],
                  },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {},
    },
  },
);

const ROUTE_WITH_OVERIDDEN_METADATA = `
import * as t from 'io-ts';
import * as h from '@api-ts/io-ts-http';
import { DateFromNumber } from 'io-ts-types';

export const route = h.httpRoute({
  path: '/foo',
  method: 'GET',
  request: h.httpRequest({
    query: {
      ipRestrict: t.boolean
    },
  }),
  response: {
    200: {
      /**
       * Testing overridden metadata
       * @format string
       */
      test: DateFromNumber
    }
  },
});
`;

testCase('route with schema with default metadata', ROUTE_WITH_OVERIDDEN_METADATA, {
  openapi: '3.0.3',
  info: {
    title: 'Test',
    version: '1.0.0',
  },
  paths: {
    '/foo': {
      get: {
        parameters: [
          {
            in: 'query',
            name: 'ipRestrict',
            required: true,
            schema: {
              type: 'boolean',
            },
          },
        ],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    test: {
                      type: 'number',
                      format: 'string',
                      title: 'Unix Time (milliseconds)',
                      description: 'Testing overridden metadata',
                    },
                  },
                  required: ['test'],
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {},
  },
});

const ROUTE_WITH_IDENTITY_CODEC = `
import * as t from 'io-ts';
import * as h from '@api-ts/io-ts-http';

export const route = h.httpRoute({
  path: '/identity',
  method: 'POST',
  request: h.httpRequest({
    body: {
      data: t.identity(t.number)
    },
  }),
  response: {
    200: {
      result: t.identity(t.number)
    }
  },
});
`;

testCase('route with t.identity codec', ROUTE_WITH_IDENTITY_CODEC, {
  openapi: '3.0.3',
  info: {
    title: 'Test',
    version: '1.0.0',
  },
  paths: {
    '/identity': {
      post: {
        parameters: [],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: {
                    type: 'number',
                  },
                },
                required: ['data'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    result: {
                      type: 'number',
                    },
                  },
                  required: ['result'],
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {},
  },
});

const ROUTE_WITH_BRAND_PREDICATE = `
import * as t from 'io-ts';
import * as h from '@api-ts/io-ts-http';

interface HexBrand {
  readonly Hex: unique symbol;
}

/**
 * A device fingerprint hash.
 */
export const FingerprintHash = t.brand(
  t.string,
  (s): s is t.Branded<string, HexBrand> => /^[0-9a-f]{64}$/.test(s),
  'FingerprintHash',
);

/**
 * @pattern ^written-by-hand$
 */
export const HandWritten = t.brand(
  t.string,
  (s): s is t.Branded<string, HexBrand> => /^[0-9a-f]{64}$/.test(s),
  'HandWritten',
);

export const Opaque = t.brand(
  t.string,
  (s): s is t.Branded<string, HexBrand> => s.trim().length > 0,
  'Opaque',
);

export const route = h.httpRoute({
  path: '/activate',
  method: 'POST',
  request: h.httpRequest({
    body: {
      fingerprintHash: FingerprintHash,
      handWritten: HandWritten,
      opaque: Opaque,
    },
  }),
  response: {
    200: {
      ok: t.boolean,
    },
  },
});
`;

testCase('route with a brand predicate', ROUTE_WITH_BRAND_PREDICATE, {
  openapi: '3.0.3',
  info: {
    title: 'Test',
    version: '1.0.0',
  },
  paths: {
    '/activate': {
      post: {
        parameters: [],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  fingerprintHash: {
                    $ref: '#/components/schemas/FingerprintHash',
                  },
                  handWritten: {
                    $ref: '#/components/schemas/HandWritten',
                  },
                  opaque: {
                    $ref: '#/components/schemas/Opaque',
                  },
                },
                required: ['fingerprintHash', 'handWritten', 'opaque'],
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    ok: {
                      type: 'boolean',
                    },
                  },
                  required: ['ok'],
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      FingerprintHash: {
        title: 'FingerprintHash',
        type: 'string',
        description: 'A device fingerprint hash.',
        pattern: '^[0-9a-f]{64}$',
      },
      HandWritten: {
        title: 'HandWritten',
        type: 'string',
        pattern: '^written-by-hand$',
      },
      Opaque: {
        title: 'Opaque',
        type: 'string',
      },
    },
  },
});
