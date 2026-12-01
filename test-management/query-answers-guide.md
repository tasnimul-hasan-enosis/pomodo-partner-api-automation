# Updating the framework after a query answer

Record every answer in `requirements/City Hive Inventory API Query Decisions.md`. Then update the relevant blocker, test case, automation and environment setting before running `npm run sync`.

## Still-open decisions

| Item                                 | Affected cases                            | Required update when answered                                                                                    |
| ------------------------------------ | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Q-09 caching                         | 53, 54, 55, 57                            | Set the cache TTL/invalidation behavior, update the freshness assertions, and set `INVENTORY_CACHE_TTL_SECONDS`. |
| Q-12 HTTPS, error codes, Retry-After | 41, 42, 59                                | Define HTTPS behavior and error codes. 400, 404 and 405 are out of Phase 1 scope.                                |
| Q-14 load thresholds                 | 60, 61                                    | Define Azure CPU and bandwidth limits for the 50/100-store runs.                                                 |
| Q-15 403 behavior                    | 35-38, 49                                 | Clarify the conflict between invalid-key 401 and the supplied 403 answer before enabling these tests.            |
| Q-16 flat-tax unit                   | 26                                        | Specify dollars or cents and update the flat-tax assertion.                                                      |
| TD-01 test data                      | 13-15, 25-26, 28-30, 33, 35-40, 51, 53-61 | Implement an isolated `TestDataProvider`, document creation, and guarantee cleanup.                              |

## Resolved decisions already applied

- Q-01: `/api/v1/partners/inventory`.
- Q-02: `{ count, products }`, without `location_id`.
- Q-03: percentage tax is a fraction; products without tax return `taxes: []`.
- Q-04: return both quantity fields.
- Q-05/Q-06: no filtering; return all products, including inactive ones.
- Q-10: include cost using the existing cost configuration.
- Q-11: Inventory settings are the Inventory checkbox under Enabled Endpoints.
- Q-13: City Hive pulls every 15 minutes.

## Feature deployment checklist

When the admin UI is available, set `FEAT-UI` to resolved, configure `LOGIN_PATH`, `TECH_CONFIG_PATH`, `COMPANY_DETAILS_PATH`, `TECH_SUPPORT_USER`, `NON_TECH_USER`, and `QA_LOGIN_PASSWORD`, then replace provisional `TODO(MCP)` locators using observed controls.

When the API is available, set `FEAT-API` to resolved, configure the required API keys, and run `npm run test:api`. Update `inventoryPath`, the schema and types together only if the deployed contract differs from the approved decisions.

Use a dedicated retailer for UI/E2E work and give both `TECH_SUPPORT` and `NON_TECH` access. Never run tests that modify data until TD-01 provides reliable isolated setup and cleanup.
