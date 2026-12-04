import assert from 'node:assert/strict';
import { test } from 'node:test';
import { redact, redactCookies } from '../api/PartnerApiClient';

test('redact keeps only the first four characters of a key', () => {
  assert.equal(redact('abcdefghijkl'), 'abcd…(redacted)');
  assert.equal(redact('short'), '***');
});

test('redactCookies hides every cookie value but keeps names and attributes', () => {
  const header = 'ASP.NET_SessionId=abc123secret; path=/; HttpOnly\n.AspNet.ApplicationCookie=XYZ789; secure';
  const shown = redactCookies(header);
  assert.equal(shown, 'ASP.NET_SessionId=<redacted>; path=/; HttpOnly\n.AspNet.ApplicationCookie=<redacted>; secure');
  assert.doesNotMatch(shown, /abc123secret|XYZ789/);
});
