import { env } from '../../src/config/env';
import { expect, test } from '../../src/fixtures';
import { tc } from '../../src/testcases/tc';
import { CLIENT_SIDE_ERRORS, tlsHandshake } from './helpers/tlsHandshake';

// Requirements, Security: "HTTPS/TLS 1.2+ only". Only TLS handshakes are made: no HTTP request, no API key.
// Soft assertions: every version is checked and recorded even when an earlier one fails.
test(tc('87-PAI-SEC-03'), async () => {
  const host = new URL(env.apiBaseUrl).hostname;

  // Step 1: Open a TLS connection to the API host on port 443 that allows only TLS 1.0; the server refuses the handshake.
  const tls10 = await tlsHandshake(host, 'TLSv1');
  expect(CLIENT_SIDE_ERRORS, `TLS 1.0 was not offered by the client (${tls10.errorCode})`).not.toContain(tls10.errorCode);
  expect.soft(tls10.protocol, 'TLS 1.0 handshake completed').toBeNull();

  // Step 2: The same with only TLS 1.1; the server refuses the handshake.
  const tls11 = await tlsHandshake(host, 'TLSv1.1');
  expect(CLIENT_SIDE_ERRORS, `TLS 1.1 was not offered by the client (${tls11.errorCode})`).not.toContain(tls11.errorCode);
  expect.soft(tls11.protocol, 'TLS 1.1 handshake completed').toBeNull();

  // Step 3: The same with only TLS 1.2; the handshake completes with TLS 1.2.
  expect((await tlsHandshake(host, 'TLSv1.2')).protocol).toBe('TLSv1.2');

  // Step 4: The same with only TLS 1.3; the handshake completes with TLS 1.3.
  expect((await tlsHandshake(host, 'TLSv1.3')).protocol).toBe('TLSv1.3');
});
