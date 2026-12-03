/**
 * Client-side Web Crypto API (AES-256-GCM) vault & TLS verification helpers.
 * Generates a non-extractable 256-bit AES-GCM CryptoKey in browser memory
 * and authenticates encrypted payloads with random 96-bit IVs.
 */

let ephemeralKeyPromise: Promise<CryptoKey> | null = null;

function getAes256Key(): Promise<CryptoKey> {
  if (!ephemeralKeyPromise) {
    ephemeralKeyPromise = window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false, // Non-extractable key inside SubtleCrypto boundary
      ['encrypt', 'decrypt']
    );
  }
  return ephemeralKeyPromise;
}

export interface SealedAesPayload {
  algorithm: 'AES-256-GCM';
  iv: string;
  ciphertext: string;
  digest: string;
  timestamp: number;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function sealWithAes256(
  plaintext: string
): Promise<SealedAesPayload | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return null;
  }

  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await getAes256Key();

  const encrypted = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    data
  );

  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);

  return {
    algorithm: 'AES-256-GCM',
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
    digest: bytesToBase64(new Uint8Array(hashBuffer)),
    timestamp: Date.now(),
  };
}

export async function unsealWithAes256(
  payload: SealedAesPayload
): Promise<string | null> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    return null;
  }

  const key = await getAes256Key();
  const iv = base64ToBytes(payload.iv);
  const ciphertext = base64ToBytes(payload.ciphertext);

  const decrypted = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv.buffer as ArrayBuffer),
    },
    key,
    new Uint8Array(ciphertext.buffer as ArrayBuffer)
  );

  return new TextDecoder().decode(decrypted);
}

export function isTlsSecureUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
