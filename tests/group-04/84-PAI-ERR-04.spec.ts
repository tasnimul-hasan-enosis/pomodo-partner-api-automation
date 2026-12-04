import { errorSchema, inventoryResponseSchema } from '../../src/api/inventory.schema';
import { schemaErrors } from '../../src/api/schema';
import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';

/** Signs of a framework error page: HTML, a stack trace or the framework version. */
const errorPage = /<html|Stack Trace|Version Information|ASP\.NET Version/i;

test(tc('84-PAI-ERR-04'), async ({ partnerApi }) => {
  // Soft assertions: step 2 still runs (and is recorded as evidence) when step 1 fails.

  // Step 1: Send GET ?search=<script> without a key; below 500, JSON in the {error:{code,message}} shape, no error page.
  const noKey = await partnerApi.getInventory({ apiKey: null, query: { search: '<script>' } });
  expect.soft(noKey.status).toBeLessThan(500);
  expect.soft(noKey.headers['content-type'] ?? '').toContain('application/json');
  expect.soft(schemaErrors(noKey.body, errorSchema)).toEqual([]);
  expect.soft(typeof noKey.body === 'string' ? noKey.body : JSON.stringify(noKey.body?.error ?? '')).not.toMatch(errorPage);

  // Step 2: Send the same request with API_KEY_A; below 500 and a JSON body (wrapper or error shape), no error page.
  const withKey = await partnerApi.getInventory({ apiKey: env.apiKeys.a, query: { search: '<script>' } });
  expect.soft(withKey.status).toBeLessThan(500);
  expect.soft(withKey.headers['content-type'] ?? '').toContain('application/json');
  // The body must follow one documented contract: the {count, products} wrapper (the parameter ignored, as in 78) or
  // the {error:{code,message}} shape (a client error). The list shows the problems against the closer contract.
  const wrapperProblems = schemaErrors(withKey.body, inventoryResponseSchema);
  const errorProblems = schemaErrors(withKey.body, errorSchema);
  expect
    .soft(wrapperProblems.length === 0 || errorProblems.length === 0 ? [] : withKey.status < 400 ? wrapperProblems : errorProblems)
    .toEqual([]);
  expect.soft(typeof withKey.body === 'string' ? withKey.body : JSON.stringify(withKey.body?.error ?? '')).not.toMatch(errorPage);
});
