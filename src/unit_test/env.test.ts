import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apiHostOf } from '../config/env';

test('apiHostOf keeps a host-only API_BASE_URL and drops trailing slashes', () => {
  assert.equal(apiHostOf('https://api.example.test'), 'https://api.example.test');
  assert.equal(apiHostOf('https://api.example.test/'), 'https://api.example.test');
});

test('apiHostOf removes a pasted inventory endpoint path so it is not requested twice', () => {
  assert.equal(apiHostOf('https://api.example.test/api/v1/partners/inventory'), 'https://api.example.test');
  assert.equal(apiHostOf('https://api.example.test/api/v1/partners/inventory/'), 'https://api.example.test');
  assert.equal(apiHostOf('https://api.example.test/prefix/api/v1/partners/inventory'), 'https://api.example.test/prefix');
});
