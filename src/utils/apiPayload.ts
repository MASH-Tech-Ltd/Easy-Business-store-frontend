import { NextResponse } from 'next/server';

const PAYLOAD_KEY =
  process.env.NEXT_PUBLIC_PAYLOAD_KEY || 'mash-sf-v1-9c4a7e2f8b1d3065';

const NONCE_LENGTH = 16;

function getRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Derives a deterministic pseudo-random keystream from PAYLOAD_KEY + per-response nonce.
 * Works identically in Node.js, Edge Runtime, and all browser contexts (HTTP & HTTPS).
 */
function transformBytes(input: Uint8Array, nonce: Uint8Array): Uint8Array {
  const keyBytes = new TextEncoder().encode(PAYLOAD_KEY);
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < keyBytes.length; i++) {
    h1 ^= keyBytes[i];
    h1 = Math.imul(h1, 0x01000193);
  }
  for (let i = 0; i < nonce.length; i++) {
    h2 ^= nonce[i];
    h2 = Math.imul(h2, 0x85ebca6b);
    h1 ^= h2 >>> 13;
  }

  let s0 = (h1 ^ 0xa5a5a5a5) >>> 0 || 1;
  let s1 = (h2 ^ 0x5a5a5a5a) >>> 0 || 2;

  const output = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i++) {
    s0 ^= s0 << 13;
    s0 ^= s0 >>> 17;
    s0 ^= s0 << 5;
    s1 = Math.imul(s1 ^ (s1 >>> 15), 0x2c1b3c6d) >>> 0;
    const keyByte = ((s0 + s1) >>> ((i & 3) * 8)) & 0xff;
    const saltByte = nonce[i % nonce.length];
    output[i] = input[i] ^ keyByte ^ saltByte;
  }
  return output;
}

export interface EncodedApiEnvelope {
  _d: string;
}

export function isEncodedEnvelope(value: unknown): value is EncodedApiEnvelope {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    typeof (value as EncodedApiEnvelope)._d === 'string'
  );
}

/**
 * Encodes any JSON-serializable payload into raw binary bytes (`nonce + ciphertext`).
 */
export function encodeApiBinary(data: unknown): Uint8Array {
  const json = JSON.stringify(data ?? null);
  const plainBytes = new TextEncoder().encode(json);
  const nonce = getRandomBytes(NONCE_LENGTH);
  const cipherBytes = transformBytes(plainBytes, nonce);

  const combined = new Uint8Array(NONCE_LENGTH + cipherBytes.length);
  combined.set(nonce, 0);
  combined.set(cipherBytes, NONCE_LENGTH);
  return combined;
}

/**
 * Decodes raw binary bytes (`nonce + ciphertext`) back into the original object.
 */
export function decodeApiBinary<T = any>(combined: Uint8Array): T {
  if (combined.length < NONCE_LENGTH) {
    throw new Error('Invalid binary API payload');
  }
  const nonce = combined.subarray(0, NONCE_LENGTH);
  const cipherBytes = combined.subarray(NONCE_LENGTH);
  const plainBytes = transformBytes(cipherBytes, nonce);
  const json = new TextDecoder().decode(plainBytes);
  return JSON.parse(json) as T;
}

/**
 * Encodes any JSON-serializable payload into an opaque envelope `{ _d: "..." }`.
 */
export function encodeApiPayload(data: unknown): EncodedApiEnvelope {
  return { _d: toBase64(encodeApiBinary(data)) };
}

/**
 * Decodes an `{ _d: "..." }` envelope back into the original object.
 * Falls back to returning `payload` directly if it is not encoded.
 */
export function decodeApiPayload<T = any>(payload: unknown): T {
  if (!isEncodedEnvelope(payload)) {
    return payload as T;
  }

  return decodeApiBinary<T>(fromBase64(payload._d));
}

/**
 * Helper for Next.js API Route Handlers to return an opaque binary response
 * (`application/octet-stream`) so DevTools Preview/Response does not show JSON.
 */
export function encodedJsonResponse(
  data: unknown,
  init?: ResponseInit
): NextResponse {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/octet-stream');
  if (!headers.has('Cache-Control')) {
    headers.set('Cache-Control', 'no-store');
  }
  headers.set('X-Content-Type-Options', 'nosniff');

  const binary = encodeApiBinary(data);
  return new NextResponse(binary as unknown as BodyInit, {
    ...init,
    headers,
  });
}

/**
 * Helper for client components to parse a Response returned by `encodedJsonResponse`.
 */
export async function parseEncodedResponse<T = any>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/octet-stream')) {
    const buffer = await res.arrayBuffer();
    return decodeApiBinary<T>(new Uint8Array(buffer));
  }
  const raw = await res.json();
  return decodeApiPayload<T>(raw);
}
