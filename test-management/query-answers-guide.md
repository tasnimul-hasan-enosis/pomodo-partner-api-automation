# Updating the framework after a query answer

Record every answer in `requirements/City Hive Inventory API Query Decisions.md`. Then update the relevant blocker, test case, automation and environment setting before running `npm run sync`.

## Still-open decisions

| Item | Affected cases | Required update when answered |
| ---- | -------------- | ----------------------------- |
| —    | —              | No open decisions.            |

## Resolved decisions already applied

- Q-01: `/api/v1/partners/inventory`.
- Q-02: `{ count, products }`, without `location_id`.
- Q-03: percentage tax is a fraction; products without tax return `taxes: []`.
- Q-04: return both quantity fields.
- Q-05/Q-06: no filtering; return all products, including inactive ones.
- Q-10: include cost using the existing cost configuration.
- Q-11: Inventory settings are the Inventory checkbox under Enabled Endpoints.
- Q-13: City Hive pulls every 15 minutes.
- Q-09: no response caching; a change is returned on the next pull (cases 53-55, 57).
- Q-12: 400, 404 and 405 are not needed; plain HTTP must not serve data; only the error shape is asserted (cases 41, 42, 59).
- Q-15: a missing, invalid or revoked key returns 401 (cases 31-33, 41, 47, 48, 50); a valid key with a disabled partner, an unchecked endpoint or a globally disabled partner returns 403 (cases 35-38, 49). Final decision of 2026-12-03, following the primary specification.
- Q-14: industry-standard k6 thresholds for the load runs (cases 60, 61): `http_req_duration` `p(95)<2000` and `p(99)<5000` (ms), `http_req_failed` `rate<0.01`, `checks` `rate>0.99` (`k6/lib/config.js`, `LOAD_THRESHOLDS`).
- TD-01: keys are created in the UI by the Tech User and stored in `.env` (BUG-004 fixed). A case whose `.env` value is still empty stops with a setup error naming the variable.
- Q-16: withdrawn (only 15 queries were raised); the flat-tax amount is only checked to be a number (case 26).
- TD-02: the Gift Card feature is enabled for the QA UI retailer (case 12).

## Feature deployment checklist

When the admin UI is available, set `FEAT-UI` to resolved, configure `LOGIN_PATH`, `TECH_CONFIG_PATH`, `COMPANY_DETAILS_PATH`, `TECH_SUPPORT_USER`, `NON_TECH_USER`, and `QA_LOGIN_PASSWORD`, then replace provisional `TODO(MCP)` locators using observed controls.

When the API is available, set `FEAT-API` to resolved, configure the required API keys, and run `npm run test:api`. Update `inventoryPath`, the schema and types together only if the deployed contract differs from the approved decisions.

Use a dedicated retailer for UI/E2E work and give both `TECH_SUPPORT` and `NON_TECH` access. Never run tests that modify data until TD-01 provides reliable isolated setup and cleanup.
