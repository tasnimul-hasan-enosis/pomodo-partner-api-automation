import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });

/**
 * Checks data against a JSON schema.
 * @param data - The value to check, for example a parsed response body.
 * @param schema - The JSON schema (see inventory.schema.ts).
 * @returns Readable problems such as "/products/3/cost must be number"; an empty list means the data is valid.
 */
export function schemaErrors(data: unknown, schema: object): string[] {
  const validate = ajv.compile(schema);
  validate(data);
  return (validate.errors ?? []).map((e) => `${e.instancePath || '/'} ${e.message}`);
}
