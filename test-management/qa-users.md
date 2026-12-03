# QA users

Each alias maps to the variable `<ALIAS>_USER` in `.env` (the e-mail address). All aliases share one password, stored only in `.env` as `QA_LOGIN_PASSWORD`. **Never write the password or an e-mail address in this file or anywhere else in the repository.** Copy `.env.example` to `.env` and fill the values.

| Alias          | `.env` variable     | Role                                                                   | Used by                                                                    |
| -------------- | ------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `TECH_SUPPORT` | `TECH_SUPPORT_USER` | Tech User                                                              | Groups 01 and 05 (Tech User Config > API)                                  |
| `NON_TECH`     | `NON_TECH_USER`     | Non-Tech User (= the merchant in the requirements; assumed alias name) | Group 02 and case 51 (Company Details > API Info)                          |
| `SUPER`        | `SUPER_USER`        | Super User (System Administration)                                     | Not used by a case yet; reserved (platform-level partner disable, case 37) |

Notes:

- The role is confirmed: the requirements' "merchant" is the Non-Tech User (`requirements/Queries_and_Answers.md`). Only the alias name `NON_TECH` is an assumption: no Non-Tech User account was listed in the previous project's user file. Create the account for the dedicated UI retailer (see **Prerequisite Test Data**, PRE-0) and correct this table if the name differs.
- The shared password was previously kept in a Markdown file in another repository. Treat it as exposed and ask for it to be changed if that repository could be seen by anyone outside QA.
- Both users must belong to the **dedicated UI retailer** that no API or performance case uses.
