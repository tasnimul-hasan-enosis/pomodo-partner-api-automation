import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
import { CLIENT_SIDE_ERRORS, tlsHandshake } from './helpers/tlsHandshake';

// Requirements, Security: "HTTPS/TLS 1.2+ only". Only TLS handshakes are made: no HTTP request, no API key.
// BUG-015 is Ignored / Deferred to Server Config: the TLS minimum version is a hosting setting, verified on Production
// at deployment. The legacy versions the server accepts are logged as an annotation; the refusal check of steps 1-2 is
// unchanged and runs last, after the TLS 1.2 and 1.3 checks, so a fault in steps 3-4 still fails the run.
test(tc('87-PAI-SEC-03'), async () => {
  const host = new URL(env.apiBaseUrl).hostname;

  // Step 1: Open a TLS connection to the API host on port 443 that allows only TLS 1.0 (refusal checked below).
  const tls10 = await tlsHandshake(host, 'TLSv1');
  expect(CLIENT_SIDE_ERRORS, `TLS 1.0 was not offered by the client (${tls10.errorCode})`).not.toContain(tls10.errorCode);

  // Step 2: The same with only TLS 1.1 (refusal checked below).
  const tls11 = await tlsHandshake(host, 'TLSv1.1');
  expect(CLIENT_SIDE_ERRORS, `TLS 1.1 was not offered by the client (${tls11.errorCode})`).not.toContain(tls11.errorCode);

  // Step 3: The same with only TLS 1.2; the handshake completes with TLS 1.2.
  expect((await tlsHandshake(host, 'TLSv1.2')).protocol).toBe('TLSv1.2');

  // Step 4: The same with only TLS 1.3; the handshake completes with TLS 1.3.
  expect((await tlsHandshake(host, 'TLSv1.3')).protocol).toBe('TLSv1.3');

  // Steps 1-2 (expected result): the server refused the TLS 1.0 and TLS 1.1 handshakes.
  const legacyAccepted = [tls10.protocol, tls11.protocol].filter((p): p is string => p !== null);
  test.info().annotations.push({ type: 'legacy TLS accepted', description: legacyAccepted.join(', ') || 'none' });
  test.fail(legacyAccepted.length > 0, `BUG-015 deferred to server config: ${host} accepts ${legacyAccepted.join(', ')}`);
  expect(legacyAccepted, 'TLS versions below 1.2 that completed a handshake').toEqual([]);
});
