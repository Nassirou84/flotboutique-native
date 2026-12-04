// Device binding: this install's own ECDSA P-256 key.
//
// The API binds every access/refresh token to the key that signed the login request and refuses
// any authenticated request this device did not sign (see the API's DeviceSignatureVerifier and
// JwtDeviceBindingListener). The private key is generated once and kept in the keychain/keystore
// through expo-secure-store; it is never sent anywhere.
//
// keyId = base64url(SHA-256(SPKI DER of the public key)).
// Signed string, joined by "\n":
//   BFU-DEVICE-V1, METHOD, URL path (no query), unix timestamp (s), nonce, base64url(SHA-256(body))
import { p256 } from '@noble/curves/nist.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const VERSION = 'BFU-DEVICE-V1';
const PRIVATE_KEY_KEY = 'flot.device_key';
const OPTIONS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

// ASN.1 header of a SubjectPublicKeyInfo for an uncompressed P-256 point (id-ecPublicKey, prime256v1).
const SPKI_P256_PREFIX = hexToBytes('3059301306072a8648ce3d020106082a8648ce3d030107034200');

type DeviceKey = { secretKey: Uint8Array; spki: string; keyId: string };

let keyPromise: Promise<DeviceKey | null> | null = null;

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function toBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = bytes[i + 1];
    const c = bytes[i + 2];
    const n = (a << 16) | ((b ?? 0) << 8) | (c ?? 0);
    out += BASE64_CHARS[(n >> 18) & 63] + BASE64_CHARS[(n >> 12) & 63];
    out += b === undefined ? '=' : BASE64_CHARS[(n >> 6) & 63];
    out += c === undefined ? '=' : BASE64_CHARS[n & 63];
  }
  return out;
}

const toBase64Url = (bytes: Uint8Array): string =>
  toBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

function buildKey(secretKey: Uint8Array): DeviceKey {
  const spki = new Uint8Array([...SPKI_P256_PREFIX, ...p256.getPublicKey(secretKey, false)]);
  return { secretKey, spki: toBase64(spki), keyId: toBase64Url(sha256(spki)) };
}

function generateSecretKey(): Uint8Array {
  // A random 32-byte scalar is a valid key except with negligible probability; retry if not.
  for (;;) {
    const candidate = Crypto.getRandomBytes(32);
    if (p256.utils.isValidSecretKey(candidate)) return candidate;
  }
}

/** This install's device key, created on first use. Null if the secure store is unavailable. */
export function getDeviceKey(): Promise<DeviceKey | null> {
  keyPromise ??= (async () => {
    try {
      const stored = await SecureStore.getItemAsync(PRIVATE_KEY_KEY, OPTIONS);
      if (stored) return buildKey(hexToBytes(stored));

      const secretKey = generateSecretKey();
      await SecureStore.setItemAsync(PRIVATE_KEY_KEY, bytesToHex(secretKey), OPTIONS);
      return buildKey(secretKey);
    } catch {
      // Retry on the next request instead of caching the failure.
      keyPromise = null;
      return null;
    }
  })();
  return keyPromise;
}

export const getDeviceKeyId = async (): Promise<string | null> => (await getDeviceKey())?.keyId ?? null;

const deviceName = (): string => `Application Flot · ${Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : Platform.OS}`;

/** Headers proving the request comes from this device, or null when there is no device key. */
export async function signRequest(method: string, path: string, body: string): Promise<Record<string, string> | null> {
  const key = await getDeviceKey();
  if (!key) return null;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = toBase64Url(Crypto.getRandomBytes(16));
  const canonical = [VERSION, method.toUpperCase(), path, timestamp, nonce, toBase64Url(sha256(utf8ToBytes(body)))].join('\n');
  // prehash (default) applies SHA-256 to the message, matching OpenSSL's ECDSA-SHA256; the compact r||s
  // form is what the API's verifier converts to DER.
  const signature = p256.sign(utf8ToBytes(canonical), key.secretKey);

  return {
    'X-Device-Key-Id': key.keyId,
    'X-Device-Public-Key': key.spki,
    'X-Device-Timestamp': timestamp,
    'X-Device-Nonce': nonce,
    'X-Device-Signature': toBase64Url(signature),
    'X-Device-Type': 'mobile',
    'X-Device-Name': encodeURIComponent(deviceName()),
  };
}
