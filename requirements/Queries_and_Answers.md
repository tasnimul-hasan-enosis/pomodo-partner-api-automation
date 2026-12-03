# **Queries \- City Hive Inventory API**

### **Q-01: Inventory Endpoint URL Path**

> - In Overview \> Phase Table, the endpoint is listed as "GET /api/partner/inventory" (singular, matching /api/partner/ for customers and orders).
> - However, in the Endpoint Section Heading, it is specified as "GET /api/partners/inventory" (plural).
> - **Query:** Can you please clarify which endpoint URL path is final and should be implemented—/api/partner/inventory or /api/partners/inventory?

- It will be /api/v1/partners/inventory

### **Q-02: Response Wrapper Structure & location\_id Inclusion**

> - Open Questions refers to "response wrapper above (location\_id, count, products list)"
> - Whereas Endpoint \> Response shows a sample wrapper containing only count and products without location\_id.
> - **Query:** Can you please clarify whether location\_id should be included in the response wrapper, and confirm whether City Hive expects this wrapper object or a plain JSON array of products?

- Note from Dev team: We don’t need location\_id in the response.
- Based on the header, we can identify the retailer. That’s why location\_id is not needed on the response.

### **Q-03: Tax Amount Format**

> - Data Mapping specifies that "Percentage taxes should be sent as actual percentage\!" (implying 6 for 6%)
> - Whereas Endpoint \> Response sample displays "type": "percentage", "amount": 0.06 (a decimal fraction).
> - **Query:** Can you please clarify whether percentage tax amounts should be sent as 0.06 or 6, what unit applies to flat taxes, and how products with no tax group should be handled?

- It will be 0.06 for 6%, and products having no tax group should return an empty array for the taxes field.

### **Q-04: Quantity Configuration & Field Usage**

> - Merchant Setup mentions configuring "Which products go online and which quantity is sent", implying a selectable setting.
> - However, Non-functional requirements \> Stock Accuracy states "Pomodo sends the real on-hand quantity; any low-stock buffer is set by the merchant in City Hive", while the Endpoint \> Response Sample returns both quantity\_on\_hand and quantity\_available.
> - **Query:** Can you please clarify if there is a configurable "which quantity is sent" option, which quantity field City Hive must consume, and whether quantity\_available is required in the payload?

- As per the mapping both the quantity\_on\_hand and the quantity\_available will be in the response.
- Mapping gets the first priority.

### **Q-05: Missing Online Product Filtering Specifications**

> - Endpoint \> Rules states "all products are always sent"
> - Whereas Testing & Acceptance describes configurable filtering ("Products to send \= All returns the full catalog, including inactive items with active: false; \= Only checked returns only products checked for this partner."), and Merchant Setup references a missing section ("Which products go online and which quantity is sent are covered in Choosing what sells online.").
> - **Query:** Can you please clarify and provide the missing "Choosing what sells online" section, including the "Products to send" options, default settings, the Online Products tab behavior, and the City Hive column specifications?

- Note from Dev: Based on meeting discussion, we don’t need a filter. All products will be in the response.
- All products are always sent including the inactive items.

### **Q-06: Phase 1 Scope for Product Filtering**

> - Endpoint \> Rules enforces no filtering ("all products are always sent"), directly contradicting Testing & Acceptance, which defines an "Only checked" mode that returns only products checked for the specific partner.
> - **Query:** Can you please clarify whether "all products are always sent" remains valid for Phase 1 or if the "Only checked" filtering mode is in scope, and confirm where per-product partner availability is stored?

- Note from Dev: Based on meeting discussion, we don’t need a filter. All products will be in the response.

### **Q-07: API Key Scope for HQ-Level Customers in Future Phases**

> - API Keys defines key scope as "One key per partner per location", whereas Open Questions (Internal) notes that "customers are global in HQ, not per location."
> - **Query:** Can you please clarify whether the API key model needs to accommodate HQ-level access (e.g., HQ key vs. location key) for Phase 2 Customers, and whether this architectural decision must be finalized before locking the Phase 1 schema?

- This will be retailer level not HQ level.

### **Q-08: Catalog & Price Level Hierarchy (HQ vs. Location)**

> - Data Mapping & Integration Model does not specify whether products and price levels are managed globally at Headquarters (HQ) or independently per store location.
> - **Query:** Can you please clarify whether the product catalog and price levels are defined per location or globally at the HQ level?

- Products are managed per HQ level but the Price level prices are per store location.

### **Q-09: Response Caching vs. Real-Time Stock Accuracy**

> - “Non-functional requirements \> Performance” suggests "evaluate caching the generated response per store for a few minutes", which conflicts with “Non-functional requirements \> Stock Accuracy” ("Quantity must reflect every change") and “Testing and Acceptance” ("Any changes to quantity updates the quantity on the next pull").
> - **Query:** Can you please clarify whether the response should be cached, and if so, what the TTL (Time To Live), invalidation rules, and per-partner/per-store isolation mechanisms are to reconcile caching with the "next pull" acceptance criterion?

- Feedback from the client: As far as caching, getting accurate data is the most important, so we may need to skip caching if that is the case. We need to avoid as much strain on the DB CPU as possible.

**25 November 2026**

### **Q-10: Inclusion & Exposure of Product Cost (COGS)**

> - Data Mapping lists cost (COGS-dependent) as a mapped field, but Endpoint \> Response Sample omits the cost field entirely.
> - **Query:** Can you please clarify if we should include cost in the API response? If yes, which cost calculation method should we use for each store (latest cost or average cost)?

- We’ll include the cost. The cost type will be based on the existing cost configuration.

### **Q-11: Missing Controls for "Inventory Settings"**

> - Merchant Setup states a tech user "sets its inventory settings in Tech User Config", yet Admin Screens \> Partner Panel only defines a toggle, Enabled Endpoints, and API Key.
> - **Query:** Can you please clarify what specific "inventory settings" are configured in Tech User Config and displayed in API Info, and which UI controls are required?

- From dev: This is the “Inventory” checkbox that will appear under “Enabled Endpoints” in the API tab of Tech User Config Options page.

**26 November 2026**

**Q-12: Standard Error Responses & Retry Rules**

- The Errors section covers basic login/key errors (`401`/`403`), but doesn't mention standard HTTP errors (`400`, `404`, `405`), insecure `HTTP` requests (http\:// instead of https\://), rate-limit wait headers (`Retry-After`), or exact `error.code` names.
- **Query:** Can you please clarify which extra HTTP error codes (`400`, `404`, `405`, non-HTTPS handling) and headers (like `Retry-After`) we need to support, along with the exact `error.code` values to return?
  - From dev: We do not need 400, 404, 405 for now

**Q-13: City Hive Polling Frequency**

- Overview and the Phase table states that City Hive pulls the full catalog "every 15 minutes", whereas “Open questions \> For City Hive (Monika)” notes that City Hive's guide mentions both "inventory every 15 minutes and also a full refresh every 45–60 minutes".
- **Query:** Can you please clarify which polling schedule City Hive will use in production: every 15 minutes, every 45–60 minutes, or a combination of both?
  - From dev: This is not relevant to us and we don’t need to bother on that. City Hive will pull after every 15 minutes

**Q-14: Performance Benchmarks & Load Testing Thresholds**

- The “Non-functional requirements \> Performance and Azure cost” says a 5,000-product store must respond in under 5 seconds and asks for CPU/bandwidth estimates for 10, 50, and 100 stores.
- Meanwhile, “Testing and acceptance” requires a 50-store load test showing "acceptable DB CPU and bandwidth in Azure" \- without giving exact numbers.
- **Query:** Can you please clarify the exact limits for "acceptable DB CPU and bandwidth", whether tests should run with or without caching, and whether all 50 stores in the load test call the API at the exact same second?
  - As the client feedback was not provided, we will use industry standard data
  - QA decision (2026-12-03): industry-standard k6 thresholds for the load runs: `http_req_duration` `p(95)<2000` and `p(99)<5000` (ms), `http_req_failed` `rate<0.01`, `checks` `rate>0.99`. Azure CPU and bandwidth are recorded for the cost estimate only.

**Q-15: HTTP 403 Forbidden Conditions & Error Message Wording**

- “Errors and edge cases” states 403 is returned when "City Hive integration turned off for the merchant",
- Whereas “Testing and acceptance” says "partner turned off or endpoint not enabled returns 403".
- **Query:** Can you please clarify if a 403 error should be returned for all three cases: global partner disabled, store toggle disabled, and Inventory endpoint unchecked? And confirm that the error.message should use generic partner wording rather than naming City Hive?
  - Yes, 403 will return when the authentication key is not correct.
  - Final clarification (2026-12-03): the primary specification (`City Hive Integration – Inventory API Requirements.docx`, "Errors and edge cases") governs: a missing, invalid or revoked API key returns **401**; a valid key with forbidden access (partner disabled, endpoint not enabled, partner globally disabled) returns **403**. The earlier answer above is superseded for invalid and revoked keys.

Additional Informations:

- Merchant user → Non-tech users
