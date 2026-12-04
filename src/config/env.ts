import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

/**
 * Reads one setting from the environment (.env is loaded above).
 * @param key - Name of the environment variable.
 * @param fallback - Value used when the variable is not set (default: empty string).
 * @returns The variable's value, or the fallback.
 */
function get(key: string, fallback = ''): string {
  return process.env[key] ?? fallback;
}

/**
 * Removes trailing slashes from a URL so paths can be appended safely.
 * @param url - The URL to clean.
 * @returns The URL without trailing slashes.
 */
function trimSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

/** Final endpoint path confirmed in Q-01. */
const INVENTORY_PATH = '/api/v1/partners/inventory';

/**
 * Turns API_BASE_URL into a host-only base. API_BASE_URL is a host (".env.example"), but it is easy to paste the
 * full endpoint URL; the client appends the endpoint path itself, which would request the path twice (404).
 * @param url - API_BASE_URL as configured.
 * @returns The URL without trailing slashes and without a trailing inventory endpoint path.
 */
export function apiHostOf(url: string): string {
  const trimmed = trimSlash(url);
  return trimmed.toLowerCase().endsWith(INVENTORY_PATH) ? trimmed.slice(0, -INVENTORY_PATH.length) : trimmed;
}

const baseUrl = get('BASE_URL', 'https://qa.pomodocloud.com/');

/**
 * The single QA data module: every environment-dependent value (URLs, users, keys, prerequisite
 * data names and IDs) is read here and nowhere else. Specs import `env` and never type these
 * values as literals. Users follow the alias rule of test-management/qa-users.md
 * (alias `TECH_SUPPORT` -> variable `TECH_SUPPORT_USER`, one shared `QA_LOGIN_PASSWORD`).
 */
export const env = {
  baseUrl,
  /** API host; defaults to the QA site (the requirements only say "<api-host>"). A full endpoint URL is reduced to its host. */
  apiBaseUrl: apiHostOf(get('API_BASE_URL') || baseUrl),
  /** Final endpoint path confirmed in Q-01. */
  inventoryPath: INVENTORY_PATH,
  partnerName: get('PARTNER_NAME', 'City Hive'),
  /** Seconds the API may serve cached inventory (Q-09). 0: the API does not cache responses. */
  cacheTtlSeconds: Number(get('INVENTORY_CACHE_TTL_SECONDS', '0')),
  paths: {
    login: get('LOGIN_PATH', '/'),
    techUserConfig: get('TECH_CONFIG_PATH'),
    companyDetails: get('COMPANY_DETAILS_PATH'),
  },
  users: {
    /** Alias TECH_SUPPORT. */
    tech: { username: get('TECH_SUPPORT_USER'), password: get('QA_LOGIN_PASSWORD') },
    /** Alias NON_TECH (assumed name, see qa-users.md). */
    nonTech: { username: get('NON_TECH_USER'), password: get('QA_LOGIN_PASSWORD') },
    /** Alias TECH_SUPPORT_B: Tech User of QA retailer B (provisions API_KEY_B; scripts/provision-test-keys.ts). */
    techB: { username: get('TECH_SUPPORT_B_USER'), password: get('QA_LOGIN_PASSWORD') },
    /** Alias TECH_SUPPORT_MASTER: Tech User of the multi-location master retailer (signs in to "Select a Company"; case 63). */
    techMaster: { username: get('TECH_SUPPORT_MASTER_USER'), password: get('QA_LOGIN_PASSWORD') },
    /** Alias TECH_SUPPORT_LOCATION_A: Tech User of location A of the multi-location retailer (provisions API_KEY_LOCATION_A). */
    techLocationA: { username: get('TECH_SUPPORT_LOCATION_A_USER'), password: get('QA_LOGIN_PASSWORD') },
    /** Alias TECH_SUPPORT_LOCATION_B: Tech User of location B of the multi-location retailer (provisions API_KEY_LOCATION_B). */
    techLocationB: { username: get('TECH_SUPPORT_LOCATION_B_USER'), password: get('QA_LOGIN_PASSWORD') },
  },
  apiKeys: {
    a: get('API_KEY_A'),
    b: get('API_KEY_B'),
    /** City Hive key of location A of the multi-location retailer (case 63). */
    locationA: get('API_KEY_LOCATION_A'),
    /** City Hive key of location B of the same multi-location retailer (case 63). */
    locationB: get('API_KEY_LOCATION_B'),
    revoked: get('API_KEY_REVOKED'),
    partnerDisabled: get('API_KEY_PARTNER_DISABLED'),
    endpointDisabled: get('API_KEY_ENDPOINT_DISABLED'),
  },
  /** IDs of prerequisite products (Test-Cases.md, PRE-2). Empty until test data exists (TD-01). */
  products: {
    sharedId: get('SHARED_PRODUCT_ID'),
    noTaxId: get('NO_TAX_PRODUCT_ID'),
    /** Product of retailer A whose tax group holds only a flat-amount tax (case 26). */
    flatTaxId: get('FLAT_TAX_PRODUCT_ID'),
    /** Product of retailer A with an open commitment (Qty Committed above 0; case 56). */
    committedId: get('COMMITTED_PRODUCT_ID'),
    inactiveId: get('INACTIVE_PRODUCT_ID'),
    nonPositiveQtyId: get('NON_POSITIVE_QTY_PRODUCT_ID'),
    /** Qty On Hand of NON_POSITIVE_QTY_PRODUCT_ID as the portal shows it (0 or below; case 30 checks it is returned unchanged). */
    nonPositiveQty: get('NON_POSITIVE_QTY'),
    retailerBOnlyId: get('RETAILER_B_ONLY_PRODUCT_ID'),
    /** Comma separated price level IDs the shared product must have, for example "3,4". */
    expectedPriceLevelIds: get('EXPECTED_PRICE_LEVEL_IDS'),
    /** Product shared by both locations of the multi-location retailer (same id at both locations; case 63). */
    locationSharedId: get('LOCATION_SHARED_PRODUCT_ID'),
    /** Controlled price-level values for the location shared product in locations A and B. */
    locationPriceLevelId: get('LOCATION_PRICE_LEVEL_ID'),
    locationAPrice: get('LOCATION_A_PRICE'),
    locationBPrice: get('LOCATION_B_PRICE'),
  },
  /** Saved login sessions written by tests/setup/auth.setup.ts. */
  authState: {
    tech: path.resolve(__dirname, '../../.auth/tech.json'),
    nonTech: path.resolve(__dirname, '../../.auth/non-tech.json'),
  },
};

/**
 * Makes sure a required setting is present.
 * @param name - Name of the setting, used in the error message.
 * @param value - The value read from the environment.
 * @returns The same value when it is not empty.
 * @throws Error when the value is empty, telling the user to set it in .env.
 */
export function requireValue(name: string, value: string): string {
  if (!value) throw new Error(`Missing required configuration: ${name}. Set it in .env (see .env.example).`);
  return value;
}
