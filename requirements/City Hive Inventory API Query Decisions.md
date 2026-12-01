# City Hive Inventory API Query Decisions

This file records the decisions received in **Queries - City Hive Integration - Inventory API (1).docx**. It supplements the original requirements where the two documents conflict. Unanswered or ambiguous items remain open blockers.

| Query       | Decision to apply in this framework                                                                                                                                                           | Status             |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Q-01        | Use `GET /api/v1/partners/inventory`.                                                                                                                                                         | Resolved           |
| Q-02        | Return the `{ count, products }` wrapper; omit `location_id`.                                                                                                                                 | Resolved           |
| Q-03        | Percentage tax is a decimal fraction (`0.06` = 6%); products without a tax group return `taxes: []`. Flat-tax units are not answered.                                                         | Partially resolved |
| Q-04        | Return both `quantity_on_hand` and `quantity_available`; the mapping takes priority.                                                                                                          | Resolved           |
| Q-05 / Q-06 | Do not filter products in Phase 1. Return all products, including inactive products.                                                                                                          | Resolved           |
| Q-07        | The reply addresses future customer access as retailer-level rather than HQ-level. It does not explicitly replace the Phase 1 requirement that a key belongs to one partner and one location. | Open               |
| Q-08        | Products are managed at HQ; price-level prices are location-specific.                                                                                                                         | Resolved           |
| Q-09        | Client feedback is pending.                                                                                                                                                                   | Open               |
| Q-10        | Include `cost`, using the retailer's existing cost configuration.                                                                                                                             | Resolved           |
| Q-11        | “Inventory settings” means the Inventory checkbox under Enabled Endpoints.                                                                                                                    | Resolved           |
| Q-12        | 400, 404 and 405 behavior is out of Phase 1 scope. HTTPS behavior and exact error codes remain unspecified.                                                                                   | Partially resolved |
| Q-13        | City Hive pulls every 15 minutes.                                                                                                                                                             | Resolved           |
| Q-14        | Client feedback is pending.                                                                                                                                                                   | Open               |
| Q-15        | The answer says an incorrect authentication key returns 403, which conflicts with the documented 401 behavior for invalid or revoked keys. Clarification is required.                         | Open               |
