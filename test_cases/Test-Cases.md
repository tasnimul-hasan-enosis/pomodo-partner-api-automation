# Pomodo Cloud test cases - Partner API (City Hive inventory integration)

## Prerequisite Test Data

Source: `City Hive Integration - Inventory API Requirements.docx`, the Jira breakdowns `PC_3689_Partner_API_Configuration_Screens.md` and `PC_3690_Partner_API_GET_Inventory_Endpoint.md`, and the query answers in `requirements/Queries_and_Answers.md` (decisions in `requirements/City Hive Inventory API Query Decisions.md`). This section is setup guidance, not test cases (it has no `###` case headings, so it does not affect case serials). The cases below must not rely on data that already exists in the environment. Create the data below on QA before Group 03, in this order. All names carry the `QA` suffix so they never collide with business data. TD-01 is resolved: keys are created in the UI by the Tech User (PRE-1) and stored in `.env`, now that Generate Key works again (BUG-004 fixed, re-tested 2026-12-03). A case whose PRE-1 or PRE-2 value is still empty in `.env` stops with a setup error that names the missing variable; that is missing test data, not an application result.

Order of preparation: PRE-0 accounts and partner -> PRE-1 API keys -> PRE-2 products and stores. Secrets are never written in this file; they come from `.env` (see `.env.example`).

#### PRE-0 Accounts and partner

Role: Super User / Tech User.

| Item                     | Value                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tech User                | QA alias `TECH_SUPPORT` with access to Tech User Config                                                                                                                        |
| Non-Tech User            | QA alias `NON_TECH` for the QA retailer (read-only API Info)                                                                                                                   |
| QA retailer for UI cases | A dedicated retailer that only the UI and end-to-end cases (Groups 01, 02, 05) use. Those cases add, enable and remove City Hive, which would revoke keys that other cases use |
| QA retailer A            | The retailer used by most cases; at least two locations (A and B). Assumption A-01: one key per partner per location, so each location has its own City Hive key               |
| QA retailer B            | A second retailer with its own key (isolation case 40); Tech User alias `TECH_SUPPORT_B` (`TECH_SUPPORT_B_USER`)                                                               |
| Partner                  | **City Hive** is added by name through the **Add Partner** popup on Tech User Config > API (PC-3689)                                                                           |
| Endpoint                 | `GET /api/v1/partners/inventory` on `https://qa.pomodocloud.com` (confirm the API host; the requirements only say `<api-host>`)                                                |

#### PRE-1 API keys

Tech User generates the keys in Tech User Config > API and stores them in `.env`; `npx tsx scripts/provision-test-keys.ts <step>` does this without showing the keys (steps `city-hive`, `extras`, `retailer-b`, `locations`, `remove-extras`). Retailer A is also the QA UI retailer, so the keys of `city-hive` must be created again after the UI cases that remove City Hive, and the dedicated partners of `extras` must be removed before 65-PAI-TAB-09 (it needs a location with no partner) and created again afterwards. The API cases (Groups 03 and 04) make about 50 calls with `API_KEY_A`; the limit is 60 requests per minute, so do not run them twice within one minute.

| Key                         | How to create                                                                                                                                 | Used by        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `API_KEY_A`                 | City Hive added, Enabled, Inventory checked, key generated (retailer A, location A)                                                           | most API cases |
| `API_KEY_B`                 | The same for retailer B                                                                                                                       | 40             |
| `API_KEY_LOCATION_A`        | City Hive added, Enabled, Inventory checked, key generated at location A of the multi-location retailer (Tech User `TECH_SUPPORT_LOCATION_A`) | 63             |
| `API_KEY_LOCATION_B`        | The same at location B of that retailer (Tech User `TECH_SUPPORT_LOCATION_B`)                                                                 | 63             |
| `API_KEY_RATE_LIMIT`        | Dedicated partner `Partner Rate Limit QA` on retailer A (Enabled, Inventory), used only by the rate-limit burst                               | 59, 90         |
| `API_KEY_REVOKED`           | Generate a key, copy it, then **Revoke** it                                                                                                   | 33             |
| `API_KEY_PARTNER_DISABLED`  | Dedicated partner `Partner Disabled QA` on retailer A: key generated, then API Status switched to Disabled                                    | 35, 38         |
| `API_KEY_ENDPOINT_DISABLED` | Dedicated partner `Partner No Inventory QA` on retailer A: Enabled, key generated, then Inventory unchecked                                   | 36             |

#### PRE-2 Products and stores

| Record                              | Value                                                                                                                                                                                                                            | Used by   |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| QA product without tax group        | Active product of retailer A with no tax group (`NO_TAX_PRODUCT_ID`)                                                                                                                                                             | 25        |
| QA product with flat tax            | Product of retailer A whose tax group is `QA Flat Tax Group` (only tax: `QA Flat Tax`, Flat $0.25), set in Inventory > Products (`FLAT_TAX_PRODUCT_ID`)                                                                          | 26        |
| QA shared product                   | Active product with at least two price levels (`SHARED_PRODUCT_ID`, `EXPECTED_PRICE_LEVEL_IDS`)                                                                                                                                  | 28, 53-55 |
| QA committed product                | Active product of retailer A with an open commitment (Qty Committed above 0, from an order) (`COMMITTED_PRODUCT_ID`)                                                                                                             | 56        |
| QA location price comparison        | Product shared by both locations of the multi-location retailer (same id) with different controlled prices for one price level (`LOCATION_SHARED_PRODUCT_ID`, `LOCATION_PRICE_LEVEL_ID`, `LOCATION_A_PRICE`, `LOCATION_B_PRICE`) | 63        |
| QA inactive product                 | Product set inactive (`INACTIVE_PRODUCT_ID`)                                                                                                                                                                                     | 29        |
| QA product with quantity 0 or below | Product with on-hand quantity 0 or negative (`NON_POSITIVE_QTY_PRODUCT_ID`; its Qty On Hand as the portal shows it in `NON_POSITIVE_QTY`)                                                                                        | 30        |
| QA product only in retailer B       | Product that exists only for retailer B (`RETAILER_B_ONLY_PRODUCT_ID`)                                                                                                                                                           | 40        |
| QA store with about 5,000 products  | Store with about 5,000 products and a key (`API_KEY_5000`; retailer A has 5,834, so it is a copy of `API_KEY_A`)                                                                                                                 | 57, 58    |
| QA stores for load                  | 50 (later 100) stores with keys, comma separated in `API_KEYS`. QA has no 50 stores: five dedicated partners `Partner Load 1 QA` to `Partner Load 5 QA` on retailer A give five keys, reused round-robin by the virtual stores   | 60, 61    |

Cases that change these records restore them at the end, as stated in the case. Product changes are made in the web portal (**Inventory > Products > Search > product**): Qty On Hand and Tax Group on Basic Details (Save & Continue, "Successfully updated product"), price level prices on Pricing (price level dialog, "Successfully updated price level."). Qty Committed cannot be edited there (it comes from orders), and sale prices with a start and end time need Inventory > Buy Down/Price Changes, which is not activated on QA retailer A (55).

## Group 01 - Tech User Config: API tab

Source: `City Hive Integration - Inventory API Requirements.docx`, section Tech User Config > API tab, and Jira `PC_3689_Partner_API_Configuration_Screens.md` (Add Partner popup); Q-11 is resolved in `requirements/City Hive Inventory API Query Decisions.md`. Group precondition: the Partner API admin UI is deployed on QA and the QA Tech User exists (**Prerequisite Test Data**, PRE-0). Each case sets up its own starting state and removes the City Hive partner again at the end.

Live implementation (re-explored on QA on 2026-12-03 after the 404 fix): the screen is **Configuration → Tech Control → Tech User Config Options** (`/Configuration/TechUserOptions`), tab **API**. The tab shows an info banner, the **Add Partner** button and a **View the Partner API documentation** link; with no partner it shows "No partners have been added for this location yet." **Add Partner** opens a popup with a **Partner Name** field and the buttons **Add Partner** and **Cancel**; on success the popup closes, the message "Partner added." is shown and the partner panel appears. A new partner is **Disabled** and has **Inventory** selected. Each partner panel uses toggle buttons, not a switch or checkboxes: **API Status** reads **Enabled** or **Disabled**, and **Enabled Endpoints** lists **Inventory**, **Customers (Coming soon)** and **Transactions (Coming soon)**. Without a key the key table shows only **API Key** with "No API key has been generated for this partner." and **Generate Key**; with a key it adds **Created On** and **Last Used** (format `MM/DD/YYYY h:mm:ss AM/PM`, **Never** when empty) and offers **Show**/**Hide**, **Regenerate** and **Revoke**. **Remove Partner** is below the table. Regenerate, Revoke and Remove Partner ask for confirmation with the buttons **YES** and **NO**. Each change is saved at once and confirmed by a short message ("Successfully saved.", "Partner removed."). Earlier on 2026-12-03 **Generate Key** failed in every partner state (BUG-004); after the fix the key states were checked live on 2026-12-03: "API key generated." is shown, the key is masked as its 3-character prefix, 16 `•` and its last 4 characters (for example `xx_••••••••••••••••1a2B`), **Show** reveals the full key and turns into **Hide**, **Created On** shows the creation time and **Last Used** reads **Never** until the key is used.

### 01-PAI-TAB-01 - API tab is visible to a Tech User with an Add Partner control

| Field        | Value                                                        |
| ------------ | ------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                 |
| Precondition | The Partner API admin UI is deployed (PRE-0).                |

| #   | Steps                                                                                         | Expected result                                                                                                               |
| --- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Configuration → Tech User Config Options** (Tech Control). | The **Tech User Config Options** page opens.                                                                                  |
| 2   | Click the **API** tab.                                                                        | The **API** tab opens with the info banner about integration partners, the **Add Partner** button and the documentation link. |

### 02-PAI-TAB-02 - City Hive can be added as a partner

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                             |
| 2   | Click **Add Partner**.                                                                                | The **Add Partner** popup opens with an empty **Partner Name** field.                              |
| 3   | Enter **City Hive** in **Partner Name** and click **Add Partner**.                                    | The popup closes, the message "Partner added." is shown and a **City Hive** partner panel appears. |
| 4   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The message "Partner removed." is shown and the City Hive panel is removed.                        |

### 03-PAI-TAB-03 - A newly added partner is disabled by default

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Read the **API Status** button of the City Hive panel.                                                | It reads **Disabled**.                                 |
| 4   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 04-PAI-TAB-04 - Partner can be enabled and disabled with the toggle

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                       |
| --- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                |
| 3   | Click the **API Status** button.                                                                      | It reads **Enabled** and the message "Successfully saved." is shown.  |
| 4   | Reload the page and open the **API** tab again.                                                       | **API Status** still reads **Enabled**.                               |
| 5   | Click the **API Status** button again.                                                                | It reads **Disabled** and the message "Successfully saved." is shown. |
| 6   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                       |

### 05-PAI-TAB-05 - Only Inventory is selectable under Enabled Endpoints

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                   |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                                   |
| 3   | Look at **Enabled Endpoints** in the City Hive panel.                                                 | Three buttons are listed: **Inventory**, **Customers (Coming soon)** and **Transactions (Coming soon)**. |
| 4   | Check whether the **Inventory** button can be clicked.                                                | The Inventory button is enabled.                                                                         |
| 5   | Check whether **Customers (Coming soon)** and **Transactions (Coming soon)** can be clicked.          | Both buttons are disabled.                                                                               |
| 6   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                                          |

### 06-PAI-TAB-06 - Remove Partner asks for confirmation and removes the panel only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                                                                                                  |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                                                                           |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                                                                                                           |
| 3   | Click **Remove Partner**.                                                                             | A confirmation asks "Removing City Hive revokes its API key and removes it from this location. The partner will stop working for this store. Continue?" with **YES** and **NO**. |
| 4   | Click **NO**.                                                                                         | The dialog closes and the City Hive panel is still shown.                                                                                                                        |
| 5   | Click **Remove Partner** again and click **YES**.                                                     | The message "Partner removed." is shown and the City Hive panel is removed.                                                                                                      |

### 07-PAI-TAB-07 - Inventory selection is persisted under Enabled Endpoints

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                          |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                   |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                   |
| 3   | Locate **Inventory** under **Enabled Endpoints**.                                                     | The Inventory button is shown and is selected (default for a new partner).               |
| 4   | Click **Inventory**.                                                                                  | Inventory is cleared (no check mark) and the message "Successfully saved." is shown.     |
| 5   | Reload the page and open the **API** tab.                                                             | Inventory remains cleared.                                                               |
| 6   | Click **Inventory** again.                                                                            | Inventory is selected (check mark shown) and the message "Successfully saved." is shown. |
| 7   | Reload the page and open the **API** tab.                                                             | Inventory remains selected.                                                              |
| 8   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                          |

### 08-PAI-KEY-01 - Generate Key shows a masked key and creation date

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                                                                                                                                                           |
| --- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                                                                                                                                    |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** panel appears; the key row says "No API key has been generated for this partner."                                                                                                                                         |
| 3   | In the City Hive panel, click **Generate Key**.                                                       | The message "API key generated." is shown and the **API Key** column shows the key masked as its 3-character prefix, 16 `•` and its last 4 characters (for example `xx_••••••••••••••••1a2B`). (BUG-004, fixed and re-tested 2026-12-03.) |
| 4   | Read **Created On** and **Last Used**.                                                                | **Created On** shows the creation date and time (`MM/DD/YYYY h:mm:ss AM/PM`); **Last Used** reads **Never**.                                                                                                                              |
| 5   | Check the buttons in the key row.                                                                     | **Show**, **Regenerate** and **Revoke** are offered; **Generate Key** is no longer shown.                                                                                                                                                 |
| 6   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                                                                                                                                                                           |

### 09-PAI-KEY-02 - Show reveals the key and it is masked by default

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                               |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                                                               |
| 3   | In the City Hive panel, click **Generate Key**.                                                       | A key is shown in the **API Key** column.                                                                                            |
| 4   | Look at the key before clicking anything.                                                             | The key is masked and the **Show** button is offered.                                                                                |
| 5   | Click **Show**.                                                                                       | The full key is readable (no `•`; its first 3 and last 4 characters are those of the masked key) and the button changes to **Hide**. |
| 6   | Click **Hide**.                                                                                       | The key is masked again and the button changes back to **Show**.                                                                     |
| 7   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                                                                      |

### 10-PAI-KEY-03 - Regenerate asks for confirmation and changes the key only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                                                                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                                                                                                                 |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                                                                                                                                                 |
| 3   | In the City Hive panel, click **Generate Key**.                                                       | A masked key is shown.                                                                                                                                                                                                 |
| 4   | Click **Show** and note the key.                                                                      | The key is readable.                                                                                                                                                                                                   |
| 5   | Click **Regenerate**.                                                                                 | A confirmation asks "Regenerating the key stops the current key from working immediately. City Hive will not be able to pull data for this location until it receives the new key. Continue?" with **YES** and **NO**. |
| 6   | Click **NO**.                                                                                         | The dialog closes and the key is unchanged.                                                                                                                                                                            |
| 7   | Click **Regenerate** again, click **YES**, then click **Show**.                                       | The message "API key regenerated." is shown and the new key differs from the noted key.                                                                                                                                |
| 8   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                                                                                                                                                        |

### 11-PAI-KEY-04 - Revoke asks for confirmation and removes the key only when confirmed

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                                                                                                                      |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                                                                                               |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                                                                                                                                                               |
| 3   | In the City Hive panel, click **Generate Key**.                                                       | A masked key is shown.                                                                                                                                                                               |
| 4   | Click **Revoke**.                                                                                     | A confirmation asks "Revoking the key stops it from working immediately. City Hive will not be able to pull data for this location until a new key is generated. Continue?" with **YES** and **NO**. |
| 5   | Click **NO**.                                                                                         | The dialog closes and the key is still shown.                                                                                                                                                        |
| 6   | Click **Revoke** again and click **YES**.                                                             | The message "API key revoked." is shown; the key row says "No API key has been generated for this partner." and **Generate Key** is offered again.                                                   |
| 7   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                                                                                                                                                                      |

### 64-PAI-TAB-08 - Add Partner popup needs a name and can be closed without adding a partner

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                 |
| 2   | Click **Add Partner**.                                                                                | The **Add Partner** popup opens; **Partner Name** is empty and the **Add Partner** button is disabled. |
| 3   | Type only spaces into **Partner Name**.                                                               | The **Add Partner** button stays disabled.                                                             |
| 4   | Replace the text with **City Hive**.                                                                  | The **Add Partner** button is enabled.                                                                 |
| 5   | Click **Cancel**.                                                                                     | The popup closes and no City Hive panel is added.                                                      |
| 6   | Click **Add Partner** again.                                                                          | The popup opens with an empty **Partner Name** field.                                                  |
| 7   | Click the **X** (Close) button in the popup header.                                                   | The popup closes and no City Hive panel is added.                                                      |

### 65-PAI-TAB-09 - API tab shows a message when the location has no partner

| Field        | Value                                                                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                                                                                                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                    |
| Precondition | The Partner API admin UI is deployed (PRE-0). No partner at all exists for the QA UI retailer location (first-time setup of a brand-new location). When the location already has partners the precondition is not met: the case is skipped, which is expected and not a defect. |

| #   | Steps                                                                                                 | Expected result                                                            |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                     |
| 2   | Look at the area below **Add Partner**.                                                               | The message "No partners have been added for this location yet." is shown. |

### 67-PAI-TAB-10 - Partner API documentation link opens Swagger UI in a new tab

| Field        | Value                                                        |
| ------------ | ------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                 |
| Precondition | The Partner API admin UI is deployed (PRE-0).                |

| #   | Steps                                                                                                 | Expected result                                                                            |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **View the Partner API documentation** link.                |
| 2   | Click **View the Partner API documentation**.                                                         | A new browser tab opens the Swagger UI page **Pomodo Partner API** at `/swagger/ui/index`. |

### 68-PAI-TAB-11 - Partner Name accepts 100 characters and cuts longer input at 100

| Field        | Value                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No partner named like the test names below exists. The test partners are removed at the end (other partners of the location are not touched). |

| #   | Steps                                                                                                 | Expected result                                                                              |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                       |
| 2   | Click **Add Partner** and type a 101-character name ("QA Max " followed by 94 × "x").                 | **Partner Name** holds only the first 100 characters (the field limit is 100).               |
| 3   | Click **Add Partner** in the popup.                                                                   | The message "Partner added." is shown and a panel with the full 100-character name is added. |
| 4   | Reload the page and open the **API** tab again.                                                       | The panel still shows the full 100-character name.                                           |
| 5   | Click **Remove Partner** on that panel and click **YES** (restores the starting state).               | The message "Partner removed." is shown and the panel is removed.                            |

### 69-PAI-TAB-12 - Partner Name with letters, digits, spaces, punctuation and symbols is saved and shown as typed

| Field        | Value                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                    |
| Precondition | The Partner API admin UI is deployed (PRE-0). No partner with the names below exists. The test partners are removed at the end. |

| #   | Steps                                                                                                 | Expected result                                                                                                                                                                                                |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                                                                                                                                                         |
| 2   | Add a partner named `QA Partner-Name_1.2, (Test) & Co's #3`.                                          | "Partner added." is shown; the panel shows the name exactly as typed.                                                                                                                                          |
| 3   | Add a partner named `QA '; DROP TABLE ApiPartner;--` (SQL-like characters).                           | "Partner added." is shown; the panel shows the name exactly as typed (no server error).                                                                                                                        |
| 4   | Add a partner named `QA 🚀 ★ Émoji` (emoji, symbol and accented letter).                              | "Partner added." is shown; the panel shows the name exactly as typed.                                                                                                                                          |
| 5   | Add a partner named `QA 1 < 2 > 0` (angle brackets that are not markup).                              | The name is refused with "Partner name cannot contain HTML tags or the characters < and >."; the popup stays open and no panel is added (`<` and `>` are not allowed, confirmed 2026-12-04). Cancel the popup. |
| 6   | Add a partner named `   QA Trim Test   ` (leading and trailing spaces).                               | "Partner added." is shown; the panel shows `QA Trim Test` without the outer spaces.                                                                                                                            |
| 7   | Reload the page and open the **API** tab again.                                                       | The four added panels still show the same names; no `QA 1 < 2 > 0` panel is shown.                                                                                                                             |
| 8   | Remove the four test partners (**Remove Partner**, **YES**).                                          | Each panel is removed.                                                                                                                                                                                         |

### 70-PAI-TAB-13 - Partner Name with HTML or script markup never runs and gives a clear result

| Field        | Value                                                                                                                                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                                                                                                                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                    |
| Precondition | The Partner API admin UI is deployed (PRE-0). The requirements do not say whether markup is allowed in a partner name, so either outcome below is accepted: saved and shown as plain text, or refused with a message that names the problem. A partner added by the test is removed at the end. |

| #   | Steps                                                                                                                                        | Expected result                                                                                                                                                                                                                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab.                                        | The **API** tab opens with the **Add Partner** button.                                                                                                                                                                                                            |
| 2   | Click **Add Partner**, type `QA <script>window.__xss=1</script><img src=x onerror="window.__xss=2">` and click **Add Partner** in the popup. | No script runs (no alert, no injected image). Either "Partner added." is shown and the panel shows the text literally, or a message explains that the name is not allowed. The message "An unexpected error occurred while adding the API partner." is not shown. |
| 3   | Reload the page and open the **API** tab again.                                                                                              | No script runs; a saved name is still shown as plain text.                                                                                                                                                                                                        |
| 4   | Remove the partner if it was added (**Remove Partner**, **YES**).                                                                            | The panel is removed.                                                                                                                                                                                                                                             |

### 71-PAI-TAB-14 - Partners are listed in alphabetical order of name, not in the order they were added

| Field        | Value                                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                                                                                                                                                                              |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                              |
| Precondition | The Partner API admin UI is deployed (PRE-0). Order observed live on 2026-12-03: the list is sorted by partner name, A to Z, ignoring upper and lower case; a new partner is placed at its alphabetical position, not at the top or the bottom. The test partners are removed at the end. |

| #   | Steps                                                                                                 | Expected result                                                                      |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button.                               |
| 2   | Add the partners `QA Order Zeta`, `qa order beta` and `QA Order Alpha`, in that order.                | "Partner added." is shown each time.                                                 |
| 3   | Read the order of the three test panels.                                                              | They appear one after another as `QA Order Alpha`, `qa order beta`, `QA Order Zeta`. |
| 4   | Reload the page and open the **API** tab again.                                                       | The order is the same.                                                               |
| 5   | Remove the three test partners (**Remove Partner**, **YES**).                                         | Each panel is removed; the other partners of the location are unchanged.             |

### 72-PAI-TAB-15 - Partner API documentation describes the inventory endpoint, its key header and its responses

| Field        | Value                                                        |
| ------------ | ------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                 |
| Precondition | The Partner API admin UI is deployed (PRE-0).                |

| #   | Steps                                                                                                              | Expected result                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open Tech User Config Options > **API** and click **View the Partner API documentation**. | The Swagger UI page **Pomodo Partner API** opens in a new tab.                                                                                                                         |
| 2   | Read the page header.                                                                                              | It says the API is read-only, that every request is authenticated with the `X-Api-Key` header over HTTPS, and that the limit is 60 requests per minute per key; Schemes shows `https`. |
| 3   | Expand **GET /api/v1/partners/inventory** under **Inventory**.                                                     | The operation shows "No parameters" and the responses 200, 401, 403, 429, 500 and 503, each with a description and an example value.                                                   |
| 4   | Read the descriptions of 401 and 403.                                                                              | 401 names `invalid_api_key` (missing, invalid or revoked key); 403 names `partner_disabled` and `endpoint_not_enabled`.                                                                |
| 5   | Expand **Models**.                                                                                                 | The models PartnerInventoryResponse, PartnerInventoryProduct, PartnerInventoryTax, PartnerInventoryPrice, PartnerApiErrorResponse and PartnerApiError are listed.                      |
| 6   | Open the **Response content type** list of the operation.                                                          | It offers only JSON types, because the API answers JSON for every request (also when XML is asked for).                                                                                |

### 73-PAI-TAB-16 - Authorize dialog of the documentation stores the API key for the X-Api-Key header and can log out

| Field        | Value                                                        |
| ------------ | ------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                 |
| Precondition | The Partner API admin UI is deployed (PRE-0).                |

| #   | Steps                                                                                                              | Expected result                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open Tech User Config Options > **API** and click **View the Partner API documentation**. | The Swagger UI page **Pomodo Partner API** opens in a new tab; the **Authorize** button shows an open lock.                                     |
| 2   | Click **Authorize**.                                                                                               | The dialog "Available authorizations" shows ApiKey (apiKey), "Partner API key from Company Details > API Info.", Name `X-Api-Key`, In `header`. |
| 3   | Type any key value and click **Authorize** in the dialog.                                                          | The dialog says "Authorized", the value is masked (`******`) and **Logout** is offered.                                                         |
| 4   | Click **Close**.                                                                                                   | The dialog closes and the **Authorize** button shows a closed lock.                                                                             |
| 5   | Click **Authorize**, then **Logout**, then **Close**.                                                              | The value field is empty again and the **Authorize** button shows an open lock.                                                                 |

### 74-PAI-TAB-17 - Try it out in the documentation sends the request and shows the API answer

| Field        | Value                                                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`), then the documentation page acting as API client with `API_KEY_A`                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                     |
| Precondition | The Partner API admin UI is deployed (PRE-0). `API_KEY_A` is valid (PRE-1). The case sends 3 inventory requests; do not run it within a minute of the API cases (60 per minute). |

| #   | Steps                                                                                                              | Expected result                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open Tech User Config Options > **API** and click **View the Partner API documentation**. | The Swagger UI page opens in a new tab.                                                                                 |
| 2   | Expand **GET /api/v1/partners/inventory** and click **Execute** without authorizing.                               | The live response shows code 401 and the body `{"error":{"code":"invalid_api_key",...}}`; the request URL uses `https`. |
| 3   | Click **Authorize**, enter an invalid key, authorize, close the dialog, click **Clear** and then **Execute**.      | The live response shows code 401 with `invalid_api_key`; the curl command sends the `X-Api-Key` header.                 |
| 4   | Click **Authorize**, **Logout**, enter `API_KEY_A`, authorize, close, click **Clear** and then **Execute**.        | The live response shows code 200 and a body that starts with `{"count":` followed by the product list.                  |
| 5   | Click **Authorize**, **Logout** and **Close** (do not leave the key in the page).                                  | The **Authorize** button shows an open lock.                                                                            |

### 75-PAI-TAB-18 - A duplicate partner name is refused, also with different upper and lower case

| Field        | Value                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`)                                                                                                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                    |
| Precondition | The Partner API admin UI is deployed (PRE-0). Behaviour observed live on 2026-12-04: the server compares names without regard to case. The test partner is removed at the end (other partners of the location are not touched). |

| #   | Steps                                                                                                  | Expected result                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab.  | The **API** tab opens with the **Add Partner** button.                                                                                        |
| 2   | Add a partner named `QA Dup Partner`.                                                                  | "Partner added." is shown and one `QA Dup Partner` panel is added.                                                                            |
| 3   | Click **Add Partner**, type `QA Dup Partner` again and click **Add Partner** in the popup.             | The message "A partner named 'QA Dup Partner' already exists for this location." is shown, the popup stays open and no second panel is added. |
| 4   | Replace the name with `qa dup partner` (same name, lower case) and click **Add Partner** in the popup. | The message "A partner named 'qa dup partner' already exists for this location." is shown, the popup stays open and no second panel is added. |
| 5   | Click **Cancel**, reload the page and open the **API** tab again.                                      | Exactly one panel is named `QA Dup Partner` (any case).                                                                                       |
| 6   | Remove `QA Dup Partner` (**Remove Partner**, **YES**).                                                 | The panel is removed.                                                                                                                         |

### 76-PAI-TAB-19 - Partner changes sent from another web site are refused (cross-site request forgery)

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`), whose signed-in session is used by a request that another web site sends                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Precondition | The Partner API admin UI is deployed (PRE-0). Requirements: only a Tech User on the API tab sets up partners, and Regenerate, Revoke and Remove Partner ask for confirmation. Both sign-in cookies are `SameSite=None` (observed 2026-12-04), so a browser sends them with a form that another site posts. The request below copies such a form post: the session cookie, an `Origin` header of another site and no anti-forgery token. A partner added by the test is removed at the end. **Phase 1 disposition (2026-12-04): BUG-013 is Ignored / Deferred (Application-Wide Issue)**: the developers will fix CSRF for the whole application in a separate issue. While the request is still carried out, step 2 is reported as an expected failure (known deferred defect) and does not fail the Phase 1 suite; the expected results are unchanged. |

| #   | Steps                                                                                                                                                                                                              | Expected result                                                                                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab.                                                                                                              | The **API** tab opens with the **Add Partner** button.                                                                                                                   |
| 2   | With the Tech User's session, send the Add Partner request (`POST /Configuration/AddApiPartner`, form field `partnerName=QA Csrf Check`) with the header `Origin: https://evil.example` and no anti-forgery token. | The request is refused: an HTTP error status, or `Success: false`. No partner is added. A 404 or the sign-in page does not count (the request did not reach the action). |
| 3   | Reload the page and open the **API** tab again.                                                                                                                                                                    | No `QA Csrf Check` panel is shown.                                                                                                                                       |
| 4   | Remove `QA Csrf Check` if it was added (**Remove Partner**, **YES**).                                                                                                                                              | The panel is removed.                                                                                                                                                    |

## Group 02 - Company Details: API Info (Non-Tech User, read-only)

Source: `City Hive Integration - Inventory API Requirements.docx`, section Company Details > Web Info > API Info. Group precondition: a Tech User has configured City Hive for the QA retailer (Group 01, PRE-0 and PRE-1). The Non-Tech User can only view this fieldset.

Live implementation (re-explored on QA on 2026-12-03 after the 404 fix): Company Details is **Configuration → Company Control → Company Details** (`/Configuration/Details`) with the tabs **Contact Info**, **Data Usage**, **Web Info** and **Time Zone**. **Web Info** holds the **API Info** fieldset with the note "To add, change or revoke an API key or partner, please contact Pomodo support." and a **View the Partner API documentation** link. With no partner it reads "No API partners have been set up for this location." Each partner panel shows a disabled **API Status** button, disabled endpoint buttons, and the key table; with a key the table adds **Created On** and **Last Used**, shows the key masked as its 3-character prefix, 16 `•` and its last 4 characters (for example `xx_••••••••••••••••1a2B`) and offers **Show**/**Hide** and **Copy** (checked live on 2026-12-03 after the BUG-004 fix). On 2026-12-03 the **Gift Card Info** fieldset was not rendered for the QA UI retailer (the Pomodo Gift Card was not active); the Gift Card feature has since been enabled for that retailer, so case 12 can run (TD-02 resolved).

### 12-PAI-INF-01 - API Info fieldset sits below Gift Card Info in Company Details > Web Info

| Field        | Value                                                                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Non-Tech User (QA alias `NON_TECH`, credentials from `.env`)                                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                        |
| Precondition | The Partner API admin UI is deployed (PRE-0). The retailer has the Pomodo Gift Card active, so Web Info shows **Gift Card Info** (TD-02, resolved). |

| #   | Steps                                                                     | Expected result                                                                       |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1   | Log in as the Non-Tech User and open **Configuration → Company Details**. | Company Details opens with the tabs Contact Info, Data Usage, Web Info and Time Zone. |
| 2   | Click the **Web Info** tab.                                               | The Web Info tab opens.                                                               |
| 3   | Find the **Gift Card Info** and **API Info** fieldsets.                   | The **API Info** fieldset is shown below **Gift Card Info**.                          |

### 13-PAI-INF-02 - API Info shows partner status, endpoints, masked key and last used

| Field        | Value                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Role         | Non-Tech User (QA alias `NON_TECH`, credentials from `.env`)                                                            |
| Environment  | `https://qa.pomodocloud.com`                                                                                            |
| Precondition | A Tech User has added City Hive, enabled it, selected Inventory and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                                | Expected result                                                                  |
| --- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1   | Log in as the Non-Tech User and open **Configuration → Company Details → Web Info**. | The Web Info tab shows the **API Info** fieldset.                                |
| 2   | Find the **City Hive** panel in **API Info**.                                        | The **API Status** button reads **Enabled**.                                     |
| 3   | Read **Enabled Endpoints** and the **API Key** column.                               | **Inventory** is selected; the key is masked with **Show** and **Copy** buttons. |
| 4   | Read **Created On** and **Last Used**.                                               | Both are shown (**Last Used** reads **Never** until the key is used).            |

### 14-PAI-INF-03 - API Info is read-only for Non-Tech Users

| Field        | Value                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Role         | Non-Tech User (QA alias `NON_TECH`, credentials from `.env`)                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                        |
| Precondition | A Tech User has added City Hive, enabled it and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                                                                            | Expected result                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Non-Tech User and open **Configuration → Company Details → Web Info**.                                             | The Web Info tab shows the **API Info** fieldset.                                                                   |
| 2   | Look for buttons to add, generate, regenerate, revoke or remove, and check the **API Status** and endpoint buttons of City Hive. | No add, generate, regenerate, revoke or remove buttons exist; the **API Status** and endpoint buttons are disabled. |
| 3   | Read the note in the fieldset.                                                                                                   | The note reads "To add, change or revoke an API key or partner, please contact Pomodo support."                     |
| 4   | Find the **View the Partner API documentation** link.                                                                            | The link is shown in the fieldset.                                                                                  |

### 15-PAI-INF-04 - Copy button copies the API key to the clipboard

| Field        | Value                                                                                               |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Role         | Non-Tech User (QA alias `NON_TECH`, credentials from `.env`)                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                        |
| Precondition | A Tech User has added City Hive, enabled it and generated a key for the QA retailer (PRE-0, PRE-1). |

| #   | Steps                                                                                | Expected result                                                                               |
| --- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 1   | Log in as the Non-Tech User and open **Configuration → Company Details → Web Info**. | The Web Info tab shows the **API Info** fieldset.                                             |
| 2   | In the **City Hive** panel click **Show**.                                           | The full key is readable.                                                                     |
| 3   | Click **Copy**, then paste into a text field.                                        | The message "API key copied to clipboard." is shown and the pasted text equals the key shown. |

### 66-PAI-ACS-01 - Non-Tech User cannot open Tech User Config Options

| Field        | Value                                                        |
| ------------ | ------------------------------------------------------------ |
| Role         | Non-Tech User (QA alias `NON_TECH`, credentials from `.env`) |
| Environment  | `https://qa.pomodocloud.com`                                 |
| Precondition | The Partner API admin UI is deployed (PRE-0).                |

| #   | Steps                                                                                  | Expected result                                                                          |
| --- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Log in as the Non-Tech User and open **Configuration → Company Details**.              | The Configuration side menu has no **Tech Control** section.                             |
| 2   | Open the Tech User Config Options address (`/Configuration/TechUserOptions`) directly. | The page reads "This option is not valid for current user." and no **API** tab is shown. |

### 77-PAI-ACS-02 - Non-Tech User cannot change partners or keys by sending the Tech User Config requests directly

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`) to prepare a partner, then the Non-Tech User (QA alias `NON_TECH`); credentials from `.env`                                                                                                                                                                                                                                                                                                      |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                         |
| Precondition | The Partner API admin UI is deployed (PRE-0). The Non-Tech User's view is read-only (14-PAI-INF-03) and Tech User Config Options is refused (66-PAI-ACS-01); this case checks that the server refuses the same changes when the page is bypassed. Observed live on 2026-12-04: each refused request answers HTTP 200 with `Success: false` and "You are not allowed to perform this action." The test partner is removed at the end. |

| #   | Steps                                                                                                                                        | Expected result                                                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. Add a partner named `QA Access Check`. | "Partner added." is shown; the panel is **Disabled** and has no key.                              |
| 2   | As the Non-Tech User (signed in), send the Add Partner request (`POST /Configuration/AddApiPartner`, `partnerName=QA Access Probe`).         | Refused: `Success: false` with "You are not allowed to perform this action."                      |
| 3   | As the Non-Tech User, send Generate Key (`POST /Configuration/GenerateApiPartnerKey`) for `QA Access Check`.                                 | Refused with the same message.                                                                    |
| 4   | As the Non-Tech User, send API Status Enabled (`POST /Configuration/SetApiPartnerEnabled`, `enabled=true`) for `QA Access Check`.            | Refused with the same message.                                                                    |
| 5   | As the Non-Tech User, send Remove Partner (`POST /Configuration/RemoveApiPartner`) for `QA Access Check`.                                    | Refused with the same message.                                                                    |
| 6   | As the Tech User, reload the page and open the **API** tab again.                                                                            | There is no `QA Access Probe` panel; `QA Access Check` is still shown, **Disabled**, with no key. |
| 7   | Remove `QA Access Check` (**Remove Partner**, **YES**).                                                                                      | The panel is removed.                                                                             |

## Group 03 - Inventory API response contract

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Endpoint and Data mapping; resolved decisions in `requirements/City Hive Inventory API Query Decisions.md` confirm the path `/api/v1/partners/inventory`, wrapper `{count, products}`, no `location_id`, and `cost` inclusion. Group precondition: **Prerequisite Test Data** PRE-1 and PRE-2. Steps are automated as Playwright API tests (see `tests/group-03/`).

### 16-PAI-RSP-01 - Valid key returns 200 with a {count, products} wrapper and no location_id

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                         |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON content type.                       |
| 2   | Read the JSON body.                                                         | The body has a numeric `count` and an array `products`. |
| 3   | Look for `location_id` in the body.                                         | There is no `location_id` property.                     |

### 17-PAI-RSP-02 - count equals the number of products returned

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result           |
| --- | --------------------------------------------------------------------------- | ------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body. |
| 2   | Compare `count` with the number of items in `products`.                     | They are equal.           |

### 18-PAI-RSP-03 - Response is gzip-compressed when requested

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                     | Expected result               |
| --- | --------------------------------------------------------- | ----------------------------- |
| 1   | Send the GET request with header `Accept-Encoding: gzip`. | HTTP 200.                     |
| 2   | Read the response headers.                                | `Content-Encoding` is `gzip`. |

### 19-PAI-FLD-01 - Every product matches the documented schema

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                                                                                                                                                                                                               |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                                                                                                                                                                     |
| 2   | Validate the body against the JSON schema of the data mapping table.        | Every product has `id`, `item_code`, `description`, `extended_description`, `package_size`, `size`, `manufacturer`, `department`, `category`, `taxes`, `prices`, `cost`, `quantity_on_hand`, `quantity_available`, `active`, `created_at`, `updated_at` with the right types. |

### 20-PAI-FLD-02 - id and item_code are strings (leading zeros preserved)

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                       |
| --- | --------------------------------------------------------------------------- | ------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.             |
| 2   | Check the type of `id` and `item_code` of every product.                    | Both are JSON strings, never numbers. |

### 21-PAI-FLD-03 - cost is present and numeric for every product

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                 |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                       |
| 2   | Check `cost` of every product.                                              | `cost` exists and is a number on every product. |

### 22-PAI-FLD-04 - created_at and updated_at are ISO-8601 timestamps with offset

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                               |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                     |
| 2   | Check `created_at` and `updated_at` of every product.                       | Values look like `2024-01-31T10:15:00-05:00` or end with `Z`. |

### 23-PAI-FLD-05 - Product ids are stable between two consecutive pulls

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                           |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                 |
| 2   | Note the product ids and send the same request again.                       | HTTP 200 and a JSON body.                                 |
| 3   | Compare the ids of both pulls.                                              | Every id of the first pull is present in the second pull. |

### 24-PAI-TAX-01 - Percentage tax amounts are decimal fractions (0.06 = 6%)

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                                                                                                 |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                                                       |
| 2   | Check every tax of type `percentage`.                                       | At least one tax is a percentage (retailer A uses PA Tax Group); every `type` is `percentage` or `flat`; every percentage `amount` is a number between 0 and 1. |

### 25-PAI-TAX-02 - Product without a tax group returns an empty taxes array

| Field        | Value                                                                                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                           |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                               |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with no tax group exists (PRE-2). |

| #   | Steps                                                                       | Expected result                             |
| --- | --------------------------------------------------------------------------- | ------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                   |
| 2   | Find the QA product with no tax group (PRE-2).                              | `taxes` is `[]` (not null and not missing). |

### 26-PAI-TAX-03 - Flat-amount tax is returned as a numeric amount

| Field        | Value                                                                                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                           |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                               |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with a flat tax exists (PRE-2, `FLAT_TAX_PRODUCT_ID`). The flat-tax unit is not specified (Q-03). |

| #   | Steps                                                                       | Expected result                                     |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                           |
| 2   | Find the QA product with a flat tax (PRE-2).                                | Its tax has `type` `flat` and `amount` is a number. |

### 27-PAI-PRC-01 - Each price has id, price_level_id, price_level and a numeric price

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                                                          |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                |
| 2   | Check `prices` of every product.                                            | Each price has `id`, `price_level_id`, `price_level` and a numeric `price`; `price_level_id` is unique inside a product. |

### 28-PAI-PRC-02 - All price levels of a product are returned

| Field        | Value                                                                                                                                                                                          |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                   |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product with at least two price levels exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                              |
| --- | --------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                    |
| 2   | Find the QA shared product (PRE-2) and list its `price_level_id` values.    | The list equals the configured price levels of that product. |

### 29-PAI-INV-01 - Inactive products are returned with active=false

| Field        | Value                                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                      |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA inactive product exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                 |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                       |
| 2   | Find the QA inactive product (PRE-2).                                       | The product is present and `active` is `false`. |

### 30-PAI-INV-02 - Zero or negative quantities are returned as-is

| Field        | Value                                                                                                                                                                             |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                  |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                      |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA product with quantity 0 or below exists (PRE-2). |

| #   | Steps                                                                       | Expected result                                                                                                                                       |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                                                                             |
| 2   | Find the QA product with quantity 0 or below (PRE-2).                       | The product is present and `quantity_on_hand` equals its Qty On Hand in the portal (`NON_POSITIVE_QTY`, 0 or below): not hidden and not changed to 0. |

### 63-PAI-PRC-03 - Price-level prices are returned for the location tied to the key

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API clients using `API_KEY_LOCATION_A` and `API_KEY_LOCATION_B` from `.env`                                                                                                                                                                                                                                                                                                                                                                                 |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Precondition | The QA multi-location retailer (master account alias `TECH_SUPPORT_MASTER`) has locations A and B (aliases `TECH_SUPPORT_LOCATION_A`, `TECH_SUPPORT_LOCATION_B`) that share their products. City Hive is enabled with the Inventory endpoint at both locations (PRE-1). The shared product `LOCATION_SHARED_PRODUCT_ID` has different controlled prices for `LOCATION_PRICE_LEVEL_ID` at the two locations (`LOCATION_A_PRICE`, `LOCATION_B_PRICE`; PRE-2). |

| #   | Steps                                                                                 | Expected result                                                                                                                               |
| --- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send the inventory request with `API_KEY_LOCATION_A`, then with `API_KEY_LOCATION_B`. | Both responses are HTTP 200 and contain the shared product.                                                                                   |
| 2   | Read the configured price level of the shared product in each response.               | Each location returns its own configured value and its own price record (`prices[].id` differs); the values differ in the controlled QA data. |

### 78-PAI-RSP-04 - Query parameters do not filter, page or switch the store

| Field        | Value                                                                                                                                                                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                                                                                                                       |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                           |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The endpoint has no parameters and always returns all products (Q-05, Q-06). `page` and `page_size` are left out: the specification lists them as an open question for City Hive. The case sends 3 requests. |

| #   | Steps                                                                                      | Expected result                                                                                      |
| --- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with `API_KEY_A` and no query string.                | HTTP 200; note `count` and the product ids.                                                          |
| 2   | Send the request again with `?limit=10&offset=5`.                                          | HTTP 200 with the same `count` and the same product ids as step 1.                                   |
| 3   | Send the request again with `?location_id=0&active=false&id=<first product id of step 1>`. | HTTP 200 with the same `count` and the same product ids as step 1 (the key alone decides the store). |

### 79-PAI-RSP-05 - The response is JSON whatever the Accept header asks for

| Field        | Value                                                                                                                                                                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                   |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The requirements say the response is JSON; 72-PAI-TAB-15 covers the documentation offering XML (BUG-009). The case sends 3 requests. |

| #   | Steps                                                                | Expected result                                                                                 |
| --- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_A` and `Accept: */*`.             | HTTP 200, `Content-Type` is `application/json` and the body is the `{count, products}` wrapper. |
| 2   | Send the GET request with `API_KEY_A` and `Accept: text/plain`.      | HTTP 200, `Content-Type` is `application/json` and the body is the `{count, products}` wrapper. |
| 3   | Send the GET request with `API_KEY_A` and `Accept: application/xml`. | HTTP 200, `Content-Type` is `application/json` and the body is the `{count, products}` wrapper. |

### 80-PAI-FLD-06 - Product ids are unique and a product lists each price level and each tax only once

| Field        | Value                                                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                     |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                         |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). City Hive keys its catalog on `id` (sku), so a repeated id or a repeated price level would overwrite data. |

| #   | Steps                                                                                  | Expected result                |
| --- | -------------------------------------------------------------------------------------- | ------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with `API_KEY_A`.                                | HTTP 200 and a JSON body.      |
| 2   | Look for product ids that appear more than once.                                       | None: every `id` appears once. |
| 3   | Look for products that list the same `price_level_id` or the same `prices[].id` twice. | None.                          |
| 4   | Look for products that list the same tax `id` twice.                                   | None.                          |

## Group 04 - Authentication, access and errors

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Authentication, Security and Errors; answers Q-12 and Q-15 in `requirements/Queries_and_Answers.md`. Q-15 (final, following the "Errors and edge cases" table of the primary specification): a missing, invalid or revoked key returns 401; a valid key with forbidden access (partner disabled at the location, Inventory endpoint not enabled, partner globally disabled) returns 403. Q-12: 400, 404 and 405 are out of scope; exact `error.code` values are not specified, so only the error shape is asserted. Group precondition: **Prerequisite Test Data** PRE-1 (all key variants). Steps are automated as Playwright API tests (see `tests/group-04/`).

### 31-PAI-AUT-01 - Missing API key returns 401

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client without a key                                       |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                                                                 | Expected result |
| --- | --------------------------------------------------------------------- | --------------- |
| 1   | Send `GET /api/v1/partners/inventory` without the `X-Api-Key` header. | HTTP 401.       |

### 32-PAI-AUT-02 - Invalid API key returns 401

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client with a random key                                   |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                                                                 | Expected result  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 1   | Send the GET request with header `X-Api-Key: invalid-key-0000000000`. | HTTP 401 (Q-15). |

### 33-PAI-AUT-03 - Revoked API key returns 401

| Field        | Value                                                                       |
| ------------ | --------------------------------------------------------------------------- |
| Role         | API client using the revoked key (`API_KEY_REVOKED` from `.env`)            |
| Environment  | `https://qa.pomodocloud.com`                                                |
| Precondition | The key `API_KEY_REVOKED` was generated and then revoked in the UI (PRE-1). |

| #   | Steps                                                                | Expected result  |
| --- | -------------------------------------------------------------------- | ---------------- |
| 1   | Send the GET request with the revoked key `API_KEY_REVOKED` (PRE-1). | HTTP 401 (Q-15). |

### 34-PAI-AUT-04 - API key in the query string is not accepted

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                                     | Expected result |
| --- | ----------------------------------------------------------------------------------------- | --------------- |
| 1   | Send `GET /api/v1/partners/inventory?api_key=<API_KEY_A>` without the `X-Api-Key` header. | HTTP 401.       |

### 35-PAI-ACC-01 - Key whose location toggle is Disabled returns 403

| Field        | Value                                                                           |
| ------------ | ------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_PARTNER_DISABLED` from `.env`                         |
| Environment  | `https://qa.pomodocloud.com`                                                    |
| Precondition | The City Hive toggle of the QA location is Disabled and the key exists (PRE-1). |

| #   | Steps                                                         | Expected result                                        |
| --- | ------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Send the GET request with `API_KEY_PARTNER_DISABLED` (PRE-1). | HTTP 403 with an `{error:{code,message}}` body (Q-15). |

### 36-PAI-ACC-02 - Key without the Inventory endpoint enabled returns 403

| Field        | Value                                                                           |
| ------------ | ------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_ENDPOINT_DISABLED` from `.env`                        |
| Environment  | `https://qa.pomodocloud.com`                                                    |
| Precondition | The Inventory checkbox is unchecked for the partner and the key exists (PRE-1). |

| #   | Steps                                                          | Expected result  |
| --- | -------------------------------------------------------------- | ---------------- |
| 1   | Send the GET request with `API_KEY_ENDPOINT_DISABLED` (PRE-1). | HTTP 403 (Q-15). |

### 38-PAI-ACC-04 - 403 message is generic and does not reveal the reason or partner name

| Field        | Value                                                   |
| ------------ | ------------------------------------------------------- |
| Role         | API client using `API_KEY_PARTNER_DISABLED` from `.env` |
| Environment  | `https://qa.pomodocloud.com`                            |
| Precondition | Same as 35-PAI-ACC-01.                                  |

| #   | Steps                                                       | Expected result                                                                                |
| --- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Send the request of 35-PAI-ACC-01 and read `error.message`. | HTTP 403 and the message uses generic partner wording: it does not contain "City Hive" (Q-15). |

### 39-PAI-SEC-01 - Response exposes no customer, payment or employee data

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                       | Expected result                                                                               |
| --- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`. | HTTP 200 and a JSON body.                                                                     |
| 2   | Scan the property names of products, taxes and prices.                      | No property name relates to customers, payment, cards, employees, e-mail, phone or passwords. |

### 40-PAI-SEC-02 - A retailer key never returns another retailer's data

| Field        | Value                                                                                                                                                                                                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer B key (`API_KEY_B`), then the QA retailer A key (`API_KEY_A`), both from `.env`                                                                                                                                                                                                     |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                         |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailers A and B, and `API_KEY_A` and `API_KEY_B` are valid (PRE-1). The product that exists only for QA retailer B exists (PRE-2). Assumption A-01: one key per partner per location; `API_KEY_A` belongs to location A of retailer A. |

| #   | Steps                                                                           | Expected result                                                          |
| --- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_B>`.     | HTTP 200; the product that exists only for retailer B is listed (PRE-2). |
| 2   | Send `GET /api/v1/partners/inventory` with header `X-Api-Key: <API_KEY_A>`.     | HTTP 200 and a JSON body with products.                                  |
| 3   | Search the response for the product that exists only for QA retailer B (PRE-2). | That product is not in the response of retailer A.                       |

### 41-PAI-ERR-01 - Error responses use the {error:{code,message}} shape

| Field        | Value                                                          |
| ------------ | -------------------------------------------------------------- |
| Role         | API client without a key                                       |
| Environment  | `https://qa.pomodocloud.com`                                   |
| Precondition | The City Hive partner is configured for QA retailer A (PRE-1). |

| #   | Steps                               | Expected result                                                                                                    |
| --- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1   | Send the GET request without a key. | HTTP 401.                                                                                                          |
| 2   | Read the JSON body.                 | The body has `error.code` and `error.message`, both non-empty strings (exact code values are not specified, Q-12). |

### 42-PAI-ERR-02 - Plain HTTP requests are rejected

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                           | Expected result                                                                                                                                                                                                              |
| --- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send the GET request to the `http://` address with `API_KEY_A`. | The data is not served over HTTP: a redirect to `https://`, a 4xx error without the catalog, or the connection refused by the server (Q-12 does not specify which). A DNS, certificate or other client error does not count. |

### 81-PAI-AUT-05 - The key header name is not case-sensitive and spaces around the key are ignored

| Field        | Value                                                                                                                                                                                                                                                                                                                      |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                                                                                                           |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                               |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). HTTP header names are not case-sensitive and spaces around a header value are not part of it, so a client library that writes the header differently must still work. The case sends 2 requests. |

| #   | Steps                                                                                                                     | Expected result                                |
| --- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1   | Send the GET request with the header written `x-api-key: <API_KEY_A>` (lower case).                                       | HTTP 200 with the `{count, products}` wrapper. |
| 2   | Send the GET request with the header written `X-API-KEY:   <API_KEY_A>   ` (upper case, spaces before and after the key). | HTTP 200 with the `{count, products}` wrapper. |

### 82-PAI-AUT-06 - Empty, combined, wrong-case or Bearer-only keys return 401

| Field        | Value                                                                                                                                                                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client with malformed variants of `API_KEY_A` (from `.env`)                                                                                                                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                  |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Q-15: a missing or invalid key returns 401. Observed live on 2026-12-04: all four variants answer 401 `invalid_api_key`. The case sends 4 requests. |

| #   | Steps                                                                                                                                            | Expected result                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| 1   | Send the GET request with an empty header `X-Api-Key:` (no value).                                                                               | HTTP 401 with an `{error:{code,message}}` body.                                          |
| 2   | Send the GET request with two keys in one header, `X-Api-Key: <API_KEY_A>, invalid-key-0000000000` (how a server reads two `X-Api-Key` headers). | HTTP 401 with an `{error:{code,message}}` body: an ambiguous key is not accepted.        |
| 3   | Send the GET request with `API_KEY_A` with the case of every letter swapped.                                                                     | HTTP 401 with an `{error:{code,message}}` body: the key is case-sensitive.               |
| 4   | Send the GET request with `Authorization: Bearer <API_KEY_A>` and no `X-Api-Key` header.                                                         | HTTP 401 with an `{error:{code,message}}` body: the key is accepted only in `X-Api-Key`. |

### 83-PAI-ERR-03 - POST, PUT, DELETE and PATCH never return or change data

| Field        | Value                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                                                                                                                                                                                                                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The API is read-only in Phase 1. Q-12: a 405 is not required (OOS-3), so any refusal is accepted. Observed live on 2026-12-04: POST, PUT and DELETE answer 405 with `Allow: GET`, PATCH answers 400. The case sends 6 requests. |

| #   | Steps                                                                                 | Expected result                                       |
| --- | ------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory` with `API_KEY_A`.                               | HTTP 200; note `count`.                               |
| 2   | Send `POST` to the same address with `API_KEY_A` and the JSON body `{"products":[]}`. | Not a 2xx status, and the body holds no product list. |
| 3   | Send `PUT` with the same key and body.                                                | Not a 2xx status, and the body holds no product list. |
| 4   | Send `DELETE` with the same key.                                                      | Not a 2xx status, and the body holds no product list. |
| 5   | Send `PATCH` with the same key and body.                                              | Not a 2xx status, and the body holds no product list. |
| 6   | Send the GET request of step 1 again.                                                 | HTTP 200 with the same `count` as step 1.             |

### 84-PAI-ERR-04 - A query string with markup returns the JSON error shape, not a server error page

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client without a key, then with `API_KEY_A` (from `.env`)                                                                                                                                                                                                                                                                                                                                                                                                         |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). Requirements: errors return a standard HTTP status and `{ "error": { "code": "...", "message": "..." } }`; 500 means a server error. The parameter is unknown, so the answer is either the normal response (as in 78-PAI-RSP-04) or a client error; a server error page with internal details is not acceptable. The case sends 2 requests. |

| #   | Steps                                                                              | Expected result                                                                                                                                                   |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Send `GET /api/v1/partners/inventory?search=<script>` (URL-encoded) without a key. | A status below 500 with a JSON body in the `{error:{code,message}}` shape (for example 401); the body holds no HTML error page, stack trace or framework version. |
| 2   | Send the same request with `API_KEY_A`.                                            | A status below 500 with a JSON body: the `{count, products}` wrapper or the `{error:{code,message}}` shape; no HTML error page, stack trace or framework version. |

### 87-PAI-SEC-03 - Only TLS 1.2 or newer is accepted; TLS 1.0 and 1.1 are refused

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | TLS client (Node `tls`) without a key: only handshakes are made, no HTTP request is sent                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Environment  | `https://qa.pomodocloud.com` (the API host of `API_BASE_URL`, port 443)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Precondition | Requirements, Security: "HTTPS/TLS 1.2+ only". The client offers exactly one version per connection and allows old ciphers (`DEFAULT@SECLEVEL=0`), so a refusal comes from the server; a client-side error (version not offered, DNS) does not count. The QA certificate is expired, so it is not verified. **Phase 1 disposition (2026-12-04): BUG-015 is Ignored / Deferred to Server Config**: the minimum TLS version is a hosting setting. The accepted legacy versions are logged, steps 3-4 are checked first, and while TLS 1.0/1.1 is still accepted the refusal check of steps 1-2 is reported as an expected failure (it does not fail the Phase 1 suite); the expected results are unchanged. TLS 1.2+ only must be verified on the Production server at deployment. |

| #   | Steps                                                           | Expected result                       |
| --- | --------------------------------------------------------------- | ------------------------------------- |
| 1   | Open a TLS connection to the API host that allows only TLS 1.0. | The server refuses the handshake.     |
| 2   | Open a TLS connection that allows only TLS 1.1.                 | The server refuses the handshake.     |
| 3   | Open a TLS connection that allows only TLS 1.2.                 | The handshake completes with TLS 1.2. |
| 4   | Open a TLS connection that allows only TLS 1.3.                 | The handshake completes with TLS 1.3. |

## Group 05 - End to end: key lifecycle and data freshness

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Key management and Inventory data; answer Q-09 (no response caching: a change is returned on the next pull) and the test-data decision TD-01. Group precondition: Groups 01 to 04 pass. Each case starts from a clean City Hive panel and removes the partner again at the end. Assumption A-01: one key per partner per location.

### 46-PAI-LIF-01 - A key generated in the UI authenticates against the inventory API

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Send `GET /api/v1/partners/inventory` with the shown key.                                             | HTTP 200 with a body that has `count` and `products`.  |
| 5   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 47-PAI-LIF-02 - Regenerating a key invalidates the old key immediately

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Note the key, click **Regenerate** and click **YES**, then click **Show** and note the new key.       | The new key differs from the old key.                  |
| 5   | Send `GET /api/v1/partners/inventory` with the old key.                                               | HTTP 401.                                              |
| 6   | Send `GET /api/v1/partners/inventory` with the new key.                                               | HTTP 200.                                              |
| 7   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 48-PAI-LIF-03 - Revoking a key makes it fail with 401

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Note the key, click **Revoke** and click **YES**.                                                     | The key is removed from the panel.                     |
| 5   | Send `GET /api/v1/partners/inventory` with the revoked key.                                           | HTTP 401.                                              |
| 6   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 49-PAI-LIF-04 - Disabling the partner returns 403 and re-enabling restores access

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Send `GET /api/v1/partners/inventory` with the key.                                                   | HTTP 200.                                              |
| 5   | Click **API Status** so it reads **Disabled**.                                                        | The panel shows Disabled.                              |
| 6   | Send `GET /api/v1/partners/inventory` with the key.                                                   | HTTP 403.                                              |
| 7   | Click **API Status** so it reads **Enabled**.                                                         | The panel shows Enabled.                               |
| 8   | Send `GET /api/v1/partners/inventory` with the key.                                                   | HTTP 200.                                              |
| 9   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 50-PAI-LIF-05 - Removing the partner invalidates its key

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Click **Remove Partner** and click **YES**.                                                           | The City Hive panel is removed.                        |
| 5   | Send `GET /api/v1/partners/inventory` with the removed partner's key.                                 | HTTP 401.                                              |

### 51-PAI-LIF-06 - Key shown in API Info (Non-Tech User) equals the key in Tech User Config

| Field        | Value                                                                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. A Non-Tech User exists (PRE-0). |

| #   | Steps                                                                                                                               | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab.                               | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                                                  | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                                                | The panel shows Enabled and the full key is readable.  |
| 4   | In a second session log in as the Non-Tech User, open **Configuration → Company Details → Web Info → API Info** and click **Show**. | The Non-Tech User sees a key.                          |
| 5   | Compare both keys.                                                                                                                  | The keys are identical.                                |
| 6   | Send `GET /api/v1/partners/inventory` with the Non-Tech User key.                                                                   | HTTP 200.                                              |
| 7   | Click **Remove Partner** and click **YES** (restores the starting state).                                                           | The City Hive panel is removed.                        |

### 52-PAI-LIF-07 - Last used is updated after a successful API call

| Field        | Value                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                |
| Environment  | `https://qa.pomodocloud.com`                                                                                                |
| Precondition | The Partner API admin UI is deployed (PRE-0). No City Hive partner exists for the QA retailer; remove it first when needed. |

| #   | Steps                                                                                                 | Expected result                                        |
| --- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens with the **Add Partner** button. |
| 2   | Click **Add Partner**, enter **City Hive** in the popup and click **Add Partner**.                    | A **City Hive** partner panel appears.                 |
| 3   | Click **API Status** so it reads **Enabled**, click **Generate Key**, then **Show**.                  | The panel shows Enabled and the full key is readable.  |
| 4   | Read **Last Used** in the key table.                                                                  | It reads **Never**.                                    |
| 5   | Send `GET /api/v1/partners/inventory` with the key.                                                   | HTTP 200.                                              |
| 6   | Reload the page, open the **API** tab and read **Last Used**.                                         | It now shows a recent date and time.                   |
| 7   | Click **Remove Partner** and click **YES** (restores the starting state).                             | The City Hive panel is removed.                        |

### 53-PAI-FRS-01 - Quantity change is returned on the next pull

| Field        | Value                                                                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                    |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). |

| #   | Steps                                                                                             | Expected result                  |
| --- | ------------------------------------------------------------------------------------------------- | -------------------------------- |
| 1   | Send the GET request with `API_KEY_A` and note `quantity_on_hand` of the QA shared product.       | HTTP 200 and the value is noted. |
| 2   | In Inventory > Products > (product) > Basic Details change Qty On Hand and click Save & Continue. | The new quantity is saved.       |
| 3   | Send the GET request again (next pull; no cache, Q-09).                                           | The new quantity is returned.    |

### 54-PAI-FRS-02 - Price level price change is returned on the next pull

| Field        | Value                                                                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                    |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2). |

| #   | Steps                                                                                                 | Expected result                                      |
| --- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1   | Send the GET request with `API_KEY_A` and note the price of one price level of the QA shared product. | HTTP 200 and the price is noted.                     |
| 2   | In Inventory > Products > (product) > Pricing open that price level, enter a new price and save.      | The new price is saved.                              |
| 3   | Send the GET request again (next pull; no cache, Q-09).                                               | The new price is returned for that `price_level_id`. |

### 55-PAI-FRS-03 - Sale start/end price is reflected on the next pull

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA shared product exists (PRE-2) with no active buy down. Inventory > Buy Down/Price Changes is activated on QA retailer A (2026-12-04). The module has no start/end date fields: **Create Buy Down** starts the sale price at once and **Remove Buy Down** ends it. "Exempt all Price Levels from Buy Downs" stays on (default), so only the Base Price level carries the sale price. The case sends about 5 requests and removes the buy down afterwards. |

| #   | Steps                                                                                                                                                                                                                                              | Expected result                                                                                                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Note the Base Price of the QA shared product. In Inventory > Buy Down/Price Changes search its Item Code, enter a Buy Down Price below the Base Price, click **Select**, **Create Buy Down**, enter Buy Down Name `QA 55-PAI-FRS-03` and **Save**. | "Successfully applied buy down."; the grid shows the Buy Down Name, the sale price as Current Base Price and the regular price as Saved Base Price. |
| 2   | Send the GET request with `API_KEY_A` during the sale.                                                                                                                                                                                             | The Base Price level of the product returns the sale price; the other price levels are unchanged.                                                   |
| 3   | End the sale: search the product, click **Select**, **Remove Buy Down** and **Save**. Send the GET request again.                                                                                                                                  | "Successfully removed buy down."; the Base Price level returns the regular price.                                                                   |

### 56-PAI-FRS-04 - quantity_available equals on-hand minus committed quantity

| Field        | Value                                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`), then API client using the generated key                                                                                                               |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                               |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). The QA committed product exists (PRE-2, `COMMITTED_PRODUCT_ID`). |

| #   | Steps                                                                                                                         | Expected result                                                                            |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | In Inventory > Products set Qty On Hand of the QA committed product to 20, save, and note Qty Committed on the Inventory tab. | Qty On Hand 20 is saved; Qty Committed is above 0.                                         |
| 2   | Send the GET request with `API_KEY_A`.                                                                                        | HTTP 200.                                                                                  |
| 3   | Read `quantity_on_hand` and `quantity_available` of the product.                                                              | `quantity_on_hand` is 20 and `quantity_available` equals 20 minus the noted Qty Committed. |

### 85-PAI-LIF-08 - A refused API call does not change Last Used

| Field        | Value                                                                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`) and the API client with `API_KEY_PARTNER_DISABLED` (from `.env`)                                                                                                                                                                                        |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                |
| Precondition | The dedicated partner `Partner Disabled QA` exists on retailer A with a key and API Status **Disabled** (PRE-1, `API_KEY_PARTNER_DISABLED`). Requirement: the admin shows each key's last **successful** use. Observed live on 2026-12-04: after a 403 call the panel still read **Never**. |

| #   | Steps                                                                                                 | Expected result                                                                  |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab. | The **API** tab opens and lists `Partner Disabled QA`, **Disabled**, with a key. |
| 2   | Read **Last Used** of `Partner Disabled QA`.                                                          | It shows **Never** or a date and time; note it.                                  |
| 3   | Send `GET /api/v1/partners/inventory` with `API_KEY_PARTNER_DISABLED`.                                | HTTP 403.                                                                        |
| 4   | Reload the page, open the **API** tab and read **Last Used** of `Partner Disabled QA` again.          | It is the same as in step 2: a refused call is not a use.                        |

### 86-PAI-LIF-09 - Two partners at one location get different keys, and disabling one leaves the other working

| Field        | Value                                                                                                                                                                                                                                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`, credentials from `.env`) and the API client with the two keys generated in the case                                                                                                                                                                                                                              |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                         |
| Precondition | The Partner API admin UI and the API are deployed (PRE-0). Requirements, API keys: "Two partners at the same location get different keys, and turning one partner off never affects the other." Two temporary partners are used (City Hive and `API_KEY_A` are not touched) and removed at the end. The case sends 4 API requests with its own keys. |

| #   | Steps                                                                                                                                                             | Expected result                                                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Configuration → Tech User Config Options** and click the **API** tab.                                                             | The **API** tab opens with the **Add Partner** button.                                  |
| 2   | Add `QA Pair Partner One` and `QA Pair Partner Two`; in each panel click **API Status** so it reads **Enabled**, select **Inventory** and click **Generate Key**. | Both panels show Enabled, Inventory selected and a masked key.                          |
| 3   | Click **Show** in both panels.                                                                                                                                    | Each shows a full key; the two keys differ.                                             |
| 4   | Send `GET /api/v1/partners/inventory` with each key.                                                                                                              | Both answer HTTP 200.                                                                   |
| 5   | Click **API Status** of `QA Pair Partner One` so it reads **Disabled**.                                                                                           | "Successfully saved."; the button reads **Disabled**.                                   |
| 6   | Send the GET request with each key again.                                                                                                                         | The key of Partner One answers HTTP 403; the key of Partner Two still answers HTTP 200. |
| 7   | Remove both partners (**Remove Partner**, **YES**).                                                                                                               | Both panels are removed.                                                                |

### 88-PAI-MAP-01 - Descriptive product fields equal the values shown in the portal

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | Tech User (QA alias `TECH_SUPPORT`) and the API client with `API_KEY_A` (from `.env`)                                                                                                                                                                                                                                                                                                                                                     |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                                                                              |
| Precondition | The QA shared product exists (`SHARED_PRODUCT_ID`, PRE-2) and `API_KEY_A` is valid (PRE-1). Data mapping: `item_code` = Item Code, `description` = Item Description (Product.Name), `extended_description` = Extended Description, `department` = Department, `category` = Category, `package_size` = package type (PackageType.Name, shown in the product page title as "(package type:quantity)"). Read only. The case sends 1 request. |

| #   | Steps                                                                                                                                                                                                                               | Expected result                                                                                                                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Log in as the Tech User, open **Inventory → Products** and open the QA shared product; read Item Code, Item Description, Extended Description, Department and Category on **Basic Details** and the package type in the page title. | The values are shown; a Department, a Category and a package type are set.                                                                              |
| 2   | Send `GET /api/v1/partners/inventory` with `API_KEY_A`.                                                                                                                                                                             | HTTP 200 with the QA shared product.                                                                                                                    |
| 3   | Compare the API fields with the portal values.                                                                                                                                                                                      | `item_code`, `description`, `extended_description` (null counts as empty), `department`, `category` and `package_size` equal the portal values exactly. |

### 89-PAI-MAP-02 - cost follows the location's "Calculate COGS Using" setting

| Field        | Value                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role         | Tech User (QA alias `TECH_SUPPORT`) and the API client with `API_KEY_A` (from `.env`)                                                                                                                                                                                                                                                                                                      |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                                                                                                                                                               |
| Precondition | The QA shared product exists (`SHARED_PRODUCT_ID`, PRE-2) and its Weighted Average Cost and Last Cost differ (observed 2026-12-04: 12 and 0), so the check can tell the two apart. Data mapping: cost is Weighted Average Cost or Last Cost depending on the COGS type; Q-10: it follows the existing cost configuration. Read only: the setting is not changed. The case sends 1 request. |

| #   | Steps                                                                                                                              | Expected result                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Log in as the Tech User and open **Configuration → Company Control → Accounting**; read **Calculate COGS Using:**.                 | It reads **Last Cost** or **Weighted Average Cost**.      |
| 2   | Open **Inventory → Products**, open the QA shared product, click **Pricing** and read **Weighted Average Cost** and **Last Cost**. | Both are shown and they differ.                           |
| 3   | Send `GET /api/v1/partners/inventory` with `API_KEY_A` and read `cost` of the QA shared product.                                   | `cost` equals the value of the method selected in step 1. |

## Group 06 - Performance and rate limit (k6)

Source: `City Hive Integration - Inventory API Requirements.docx`, sections Performance and Rate limiting; City Hive pulls every 15 minutes (Q-13). Q-14 is resolved with industry-standard k6 thresholds for the load runs (60, 61): `http_req_duration` `p(95)<2000` and `p(99)<5000` ms, `http_req_failed` `rate<0.01`, `checks` `rate>0.99`. No numeric CPU or bandwidth limit was given; Azure Monitor values are recorded for the cost estimate. Group precondition: **Prerequisite Test Data** PRE-1 and PRE-2. Steps are run with k6 (see `k6/`). CPU and bandwidth of the Azure resources are read in Azure Monitor.

### 57-PAI-PRF-01 - Single store with about 5,000 products responds in under 5 seconds

| Field        | Value                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_5000` from `.env`                                                                         |
| Environment  | `https://qa.pomodocloud.com`                                                                                        |
| Precondition | The QA store with about 5,000 products exists (PRE-2). No response cache (Q-09), so every pull shows the real time. |

| #   | Steps                                                                       | Expected result                                       |
| --- | --------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | Run `k6/group-06/57-PAI-PRF-01.js` with `API_KEY_5000` (one user, 5 pulls). | Every response is HTTP 200 with about 5,000 products. |
| 2   | Read the maximum response time.                                             | The maximum is under 5 seconds.                       |

### 58-PAI-PRF-02 - Compressed 5,000-product payload stays under 1 MB

| Field        | Value                                                  |
| ------------ | ------------------------------------------------------ |
| Role         | API client using `API_KEY_5000` from `.env`            |
| Environment  | `https://qa.pomodocloud.com`                           |
| Precondition | The QA store with about 5,000 products exists (PRE-2). |

| #   | Steps                                                                                            | Expected result                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Run `k6/group-06/58-PAI-PRF-02.js` (pulls the 5,000-product store with `Accept-Encoding: gzip`). | HTTP 200.                                                                                                                                                        |
| 2   | Read `Content-Encoding` and `Content-Length`.                                                    | `Content-Encoding` is `gzip` and `Content-Length` is under 1 MB (the case fails on purpose when no `Content-Length` is sent; check the wire size manually then). |

### 59-PAI-PRF-03 - Rate limit: more than 60 requests per minute returns 429

| Field        | Value                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the dedicated rate-limit key (`API_KEY_RATE_LIMIT` from `.env`)                                                                                                             |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                 |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked and the key `API_KEY_RATE_LIMIT` exists; no other case uses it, because the burst blocks it for about a minute (PRE-1). |

| #   | Steps                                                                                              | Expected result                                                                                                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Run `k6/group-06/59-PAI-PRF-03.js`: 70 requests with `API_KEY_RATE_LIMIT` within about 30 seconds. | The run completes.                                                                                                                                                                                                    |
| 2   | Count the responses.                                                                               | Exactly 60 are HTTP 200 (the limit is 60, not lower) and at least one is HTTP 429; every 429 has the `{error:{code,message}}` body (re-run if the burst crossed a window boundary; the window type is not specified). |

### 60-PAI-PRF-04 - 50 stores pulling at the same time stay within the response-time targets

| Field        | Value                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API clients using the keys in `API_KEYS`                                                                                                                                                                                                    |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                                |
| Precondition | 50 QA stores with keys exist (`API_KEYS`, PRE-2). City Hive pulls every 15 minutes. Thresholds: accepted QA latency baseline (BUG-007 Ignored / Accepted Baseline, no client threshold defined, 2026-12-04) and Q-14 for errors and checks. |

| #   | Steps                                                                          | Expected result                                                                                                                                                                                                                                              |
| --- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Run `k6/group-06/60-PAI-PRF-04.js` with 50 stores (one key each, `STORES=50`). | All 50 pulls are sent.                                                                                                                                                                                                                                       |
| 2   | Read the k6 thresholds of the run.                                             | p95 is under 15 seconds and p99 under 20 seconds (accepted QA baseline, `LOAD_BASELINE_MS`; the Q-14 targets p95 2 s / p99 5 s are recorded for reference only), the failed-request rate is under 1 percent and the check pass rate above 99 percent (Q-14). |
| 3   | Read CPU and bandwidth of the Azure resources in Azure Monitor.                | The values are recorded for the cost estimate (Q-14 sets no numeric CPU or bandwidth limit).                                                                                                                                                                 |

### 61-PAI-PRF-05 - Scaling run at 10, 50 and 100 stores

| Field        | Value                                                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API clients using the keys in `API_KEYS`                                                                                                                                                                   |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                               |
| Precondition | 100 QA stores with keys exist (`API_KEYS`, PRE-2). Thresholds: accepted QA latency baseline (BUG-007 Ignored / Accepted Baseline, no client threshold defined, 2026-12-04) and Q-14 for errors and checks. |

| #   | Steps                                                                            | Expected result                                                                                                                                                                                                                                              |
| --- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Run `k6/group-06/61-PAI-PRF-05.js` three times with `STORES=10`, `50` and `100`. | All three runs complete.                                                                                                                                                                                                                                     |
| 2   | Compare p95 and error rate of the three runs.                                    | Each run meets the thresholds: p95 under 15 seconds and p99 under 20 seconds (accepted QA baseline; Q-14 targets p95 2 s / p99 5 s for reference only), failed-request rate under 1 percent, check pass rate above 99 percent (Q-14); the trend is recorded. |

### 62-PAI-PRF-06 - Smoke: the endpoint answers quickly under minimal load

| Field        | Value                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using the QA retailer A key (`API_KEY_A` from `.env`)                                                          |
| Environment  | `https://qa.pomodocloud.com`                                                                                              |
| Precondition | The City Hive partner is enabled with the Inventory endpoint checked for QA retailer A, and `API_KEY_A` is valid (PRE-1). |

| #   | Steps                                                                  | Expected result                                               |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1   | Run `k6/group-06/62-PAI-PRF-06.js` (1 user, 5 pulls) with `API_KEY_A`. | The run completes.                                            |
| 2   | Read the error rate and p95.                                           | The error rate is under 1 percent and p95 is under 5 seconds. |

### 90-PAI-PRF-07 - The rate limit is counted per key and the limited key recovers after a minute

| Field        | Value                                                                                                                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role         | API client using `API_KEY_RATE_LIMIT` and the first key of `API_KEYS` (`Partner Load 1 QA`), both of retailer A (from `.env`)                                                                                                 |
| Environment  | `https://qa.pomodocloud.com`                                                                                                                                                                                                  |
| Precondition | Requirements, Security: 60 requests per minute **per key**, 429 when exceeded. Both keys belong to the same location (PRE-1, PRE-2). Run this case last and at least one minute after 59-PAI-PRF-03, which uses the same key. |

| #   | Steps                                                                                          | Expected result                                                                         |
| --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Run `k6/group-06/90-PAI-PRF-07.js`: 70 requests with `API_KEY_RATE_LIMIT` as fast as possible. | No more than 60 are HTTP 200, at least one is HTTP 429, and every answer is 200 or 429. |
| 2   | Right away, send one request with the first key of `API_KEYS`.                                 | HTTP 200: the other key of the location is not limited.                                 |
| 3   | Right away, send one request with `API_KEY_RATE_LIMIT`.                                        | HTTP 429: the key is still limited.                                                     |
| 4   | Wait 61 seconds and send one request with `API_KEY_RATE_LIMIT`.                                | HTTP 200: the key works again after a full minute.                                      |

## Out of scope (not test cases)

These items were in the original requirements but were descoped by the answers in `requirements/Queries_and_Answers.md`. They have no `###` heading, so they do not affect case serials and are not automated.

| Ref   | Item                                      | Reason                                                                                                                                                   |
| ----- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OOS-1 | Products to send: "Only checked" filter   | Q-05 and Q-06: no filtering; all products are always returned                                                                                            |
| OOS-2 | Online Products tab "City Hive" column    | Q-06: not part of this phase                                                                                                                             |
| OOS-3 | HTTP 400, 404 and 405 error responses     | Q-12: not needed for now                                                                                                                                 |
| OOS-4 | Partner disabled globally by Pomodo (403) | No platform-level partner disable exists in Pomodo (confirmed 2026-12-03). The former case 37-PAI-ACC-03 was removed; its ID is retired and never reused |
