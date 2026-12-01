**Database tables**

Partners never get access to Pomodo's database or tables. They only see what the API returns. The API reads the **existing** product, price, inventory, tax and location tables with a read-only query; no product data is copied into new tables.

New tables are needed only to manage partners and keys (names are suggestions; dev to adjust):

| New table          | Holds                                                                                               |
| :----------------- | :-------------------------------------------------------------------------------------------------- |
| ApiPartner         | One row per partner (City Hive): id (identity insert), name, active                                 |
| LocationApiPartner | One row per location \+ partner: on/off, encrypted key, created date/by, revoked date/by, last used |

**Admin screens**

Two screen changes: a new **API** tab in Tech User Config where Pomodo sets up partners, and a read-only **API Info** fieldset in Company Details \> Web Info where the merchant (non-tech user) views and copies keys.

**Tech User Config \> API tab (tech users only)**

- The tab applies to the location the tech user is logged into.
- **Add Partner:** a Add Partner button opens a popup to take a partner name. Each added partner gets its own panel.
- **Partner panel:** an Enabled / Disabled toggle in the header, styled like the existing toggle buttons. Turning it off blocks that partner's key immediately.
- **Enabled Endpoints:** checkboxes for Inventory (available now); Customers and Transactions show as disabled with "Coming soon" until those phases ship. Only endpoints the partner is allowed to use are shown.
- **API Key:** the masked key, created date, last used, and Show / Regenerate / Revoke, or Generate Key when there is none.
- **Remove Partner** revokes the key and removes the partner from the location.
- **Regenerate, Revoke** and **Remove Partner** ask for confirmation, since the partner stops working for that store until it gets a new key.

**Company Details \> Web Info \> API Info fieldset (merchant/non-tech, read only)**

- New fieldset below Gift Card Info, with one panel per partner set up for the location.
- Each panel shows the partner's status, enabled endpoints, inventory settings, and the key with **Show** and **Copy** buttons plus last used.
- No add, edit, generate or revoke controls. A note tells the merchant (non-tech user) to contact Pomodo support for changes.
