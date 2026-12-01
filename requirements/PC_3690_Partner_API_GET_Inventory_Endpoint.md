GET **https\://\<api-host\>/api/v1/partners/inventory** returns the full product catalog for the store tied to the API key, every time it is called. City Hive does not want changes-only responses; it stores each snapshot to track quantities and troubleshoot missing products.

Request

- Header: X-Api-Key: \<key\>
- No required parameters. Optional page and page_size (default: all products in one response) in case City Hive wants paging; see Open questions.
- Response is JSON, gzip-compressed when the caller accepts it.

**Response**

```json
{
  "count": 4182,
  "products": [
    {
      "id": "10452",
      "item_code": "018200001109",
      "description": "Yuengling Lager 12pk 12oz Cans",
      "extended_description": null,
      "package_size": "12pk",
      "size": "12oz",
      "manufacturer": "Yuengling",
      "department": "Beer",
      "category": "Domestic Lager",
      "taxes": [
        {
          "id": "1",
          "name": "PA Sales Tax",
          "type": "percentage",
          "amount": 0.06
        },
        {
          "id": "2",
          "name": "Allegheny County Tax",
          "type": "percentage",
          "amount": 0.01
        }
      ],
      "prices": [
        {
          "id": "1",
          "price_level_id": 3,
          "price_level": "Retail",
          "price": 14.99
        },
        {
          "id": "2",
          "price_level_id": 4,
          "price_level": "Bar",
          "price": 13.49
        }
      ],
      "quantity_on_hand": 12,
      "quantity_available": 8,
      "active": true,
      "created_at": "2024-03-01T09:15:00-05:00",
      "updated_at": "2026-11-10T16:40:05-05:00"
    }
  ]
}
```

**Rules**

- **Products sent:** all products are always sent.
- **Inactive products:** products deactivated or deleted are still returned with active: false.
- Field names match those in Pomodo generally – mappings are below. New optional fields may be added later; nothing is renamed or removed.

**Data mapping**

City Hive fields are provided for reference and are not needed for development.

| API field            | Pomodo DB Field (Table.Field)                                                                                                                              | City Hive Field | Notes                                                                                                                                  |
| :------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| id                   | [Product.id — Every product has an identity](http://product.id/)                                                                                           | sku             |                                                                                                                                        |
| item_code            | Product.ItemCode                                                                                                                                           | upc             | Send as text to keep leading zeros.                                                                                                    |
| description          | Product.Name                                                                                                                                               | product_name    | API name matches GUI name here.                                                                                                        |
| extended_description | Product.Description                                                                                                                                        | description     | API name matches GUI name here.                                                                                                        |
| package_size         | PackageType.Name                                                                                                                                           | size (partial)  |                                                                                                                                        |
| size                 | Beer Report custom field dropdown text                                                                                                                     | size (partial)  |                                                                                                                                        |
| manufacturer         | Manufacturer.Name                                                                                                                                          |                 |                                                                                                                                        |
| category             | Category.Name                                                                                                                                              | category        |                                                                                                                                        |
| department           | Department.Name                                                                                                                                            | department      |                                                                                                                                        |
| prices               | id: [ProductPrice.Id](http://productprice.id/)price_level: PriceLevel.Nameprice_level_id: [PriceLevel.Id](http://pricelevel.id/)price: ProductPrices.Price | price_levels    | Array                                                                                                                                  |
| cost                 | Depends on COGS type: Either Inventories.weightedaveragecost or retailerproduct.lastcost                                                                   | cost            |                                                                                                                                        |
| taxes                | id: [Tax.id](http://tax.id/) name: Tax.Nametype: Tax.Type (“percentage” or “flat”)amount: Tax.Amount                                                       | taxes           | Array.Only send taxes in product’s tax group.Type is “percentage” or “flat”.**Percentage taxes should be sent as actual percentage\!** |
| quantity_on_hand     | Inventories.QuantityOnHand                                                                                                                                 |                 |                                                                                                                                        |
| quantity_available   | Calculated: Inventories.QuantityOnHand \- Inventories.QuantityCommitted                                                                                    |                 |                                                                                                                                        |
| active               | RetailerProduct.Active                                                                                                                                     | active          |                                                                                                                                        |
| created_at           | Product.CreatedAt                                                                                                                                          | creation time   |                                                                                                                                        |
| updated_at           | Product.UpdatedAt                                                                                                                                          | update time     |                                                                                                                                        |

Additional Note

**Performance and Azure cost**

- Target: a 5,000-product store returns in under 5 seconds.
- Build the response from one lean, read-only query (no Entity Framework change tracking, no OPTION (RECOMPILE)), the same issues that hurt the existing /api/DataSync endpoints.
- **Note from Dan:** Do we want to use a SQL query or stored procedure here to avoid EF overhead?
- Gzip compression on. A 5,000-product response is roughly 5 MB uncompressed and well under 1 MB compressed.
- Dev to evaluate caching the generated response per store for a few minutes, so repeat calls don't hit the database.
- Before go-live, estimate DB CPU and outbound bandwidth for 10, 50 and 100 stores, and add the endpoint to Azure monitoring.

**Stock accuracy**

- Quantity must reflect every change: POS sales, cloud orders, receiving, transfers, adjustments and counts. A wrong quantity means cancelled DoorDash/Uber Eats orders.
- Pomodo sends the real on-hand quantity; any low-stock buffer is set by the merchant in City Hive.

**Security**

- HTTPS/TLS 1.2+ only; keys never in the URL.
- Read-only in Phase 1\. No customer, payment or employee data returned.
- Rate limit: 60 requests per minute per key, returning 429 when exceeded.
- Later, optional: restrict keys to City Hive's IP ranges if they provide them.

**Logging and support**

- Show each key's last successful use (by partner and store) in the admin, so support can answer "why isn't my item showing on DoorDash?"

**Errors and edge cases**

Errors return a standard HTTP status and { "error": { "code": "...", "message": "..." } }.

| Status    | When                                                             |
| :-------- | :--------------------------------------------------------------- |
| 401       | Missing, invalid or revoked API key                              |
| 403       | Valid key, but City Hive integration turned off for the merchant |
| 429       | Rate limit exceeded                                              |
| 500 / 503 | Server error or maintenance; City Hive retries on its next pull  |

**Edge cases**

- **Negative or zero quantity:** send the real number.
- **Integration turned off:** the key stops working immediately (403).

Testing and acceptance

Phase 1 is done when City Hive pulls a pilot store's inventory every 15 minutes and DoorDash/Uber Eats show the same prices and quantities as Pomodo.

> - A key returns only its own store's products; another store's data never appears.
> - Invalid or revoked key returns 401; partner turned off or endpoint not enabled returns 403\.
> - Products to send \= All returns the full catalog, including inactive items with active: false; \= Only checked returns only products checked for this partner.
> - Online Products tab: the City Hive column shows, filters and Select All work, and saved changes appear on the product E-Commerce tab and in the next pull.
> - Any changes to quantity updates the quantity on the next pull.
> - A price change and a sale start/end each show on the next pull.
> - price_levels lists every price level for the product; sku stays the same across pulls.
> - A 5,000-product store responds in under 5 seconds.
> - Load test: 50 stores pulled every 15 minutes shows acceptable DB CPU and bandwidth in Azure.
> - Pilot: one live store, spot-check 25 items (price and quantity) between Pomodo and City Hive.
