import tls from 'tls';

/** Result of one TLS handshake attempt. */
export interface HandshakeResult {
  /** The negotiated protocol, for example "TLSv1.2"; null when the handshake did not complete. */
  protocol: string | null;
  /** The error code when the handshake failed, for example "ERR_SSL_TLSV1_ALERT_PROTOCOL_VERSION"; empty on success. */
  errorCode: string;
}

/** Client-side errors: the client never offered the version, so a failure with one of these proves nothing about the server. */
export const CLIENT_SIDE_ERRORS = ['ERR_SSL_NO_PROTOCOLS_AVAILABLE', 'ERR_TLS_INVALID_PROTOCOL_VERSION', 'ENOTFOUND', 'EAI_AGAIN'];

/**
 * Opens a TLS connection that allows exactly one protocol version and reports whether the server completed the
 * handshake. The cipher list is lowered (`DEFAULT@SECLEVEL=0`) so the Node/OpenSSL client really offers TLS 1.0 and
 * 1.1; certificate checks are off because the QA certificate is expired (as Playwright's ignoreHTTPSErrors). No HTTP
 * request and no key are sent.
 * @param host - Host name of the API, for example "qa.pomodocloud.com".
 * @param version - The only TLS version the client allows, for example "TLSv1".
 * @param timeoutMs - How long to wait for the handshake (default 15000 ms).
 * @returns The negotiated protocol, or null with the error code.
 */
export function tlsHandshake(host: string, version: tls.SecureVersion, timeoutMs = 15_000): Promise<HandshakeResult> {
  return new Promise((resolve) => {
    const socket = tls.connect({
      host,
      port: 443,
      servername: host,
      minVersion: version,
      maxVersion: version,
      ciphers: 'DEFAULT@SECLEVEL=0',
      rejectUnauthorized: false,
    });
    socket.setTimeout(timeoutMs, () => {
      socket.destroy();
      resolve({ protocol: null, errorCode: 'ETIMEDOUT' });
    });
    socket.once('secureConnect', () => {
      resolve({ protocol: socket.getProtocol(), errorCode: '' });
      socket.end();
    });
    socket.once('error', (e: NodeJS.ErrnoException) => resolve({ protocol: null, errorCode: e.code ?? e.message }));
  });
}
