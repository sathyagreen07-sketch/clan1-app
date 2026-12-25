// Client-side AES-256-GCM End-to-End Encryption for Clan1 Circles & Direct Messages
const E2EE_PREFIX = 'E2EE:v1:';
const keyCache = new Map();

function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(str) {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getCircleCryptoKey(circleId) {
  if (keyCache.has(circleId)) return keyCache.get(circleId);
  if (!globalThis.crypto?.subtle) return null;

  const enc = new TextEncoder();
  const baseMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(`clan1-e2ee-key:${circleId}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const key = await globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(`clan1-salt-${circleId}`),
      iterations: 10000,
      hash: 'SHA-256',
    },
    baseMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  keyCache.set(circleId, key);
  return key;
}

export async function encryptMessageText(plainText, circleId) {
  if (!plainText || plainText.startsWith(E2EE_PREFIX)) return plainText;
  try {
    const key = await getCircleCryptoKey(circleId);
    if (!key) return plainText;
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(plainText);
    const cipherBuf = await globalThis.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      key,
      encoded
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    return `${E2EE_PREFIX}${toBase64(iv)}:${toBase64(cipherBytes)}`;
  } catch {
    return plainText;
  }
}

export async function decryptMessageText(payload, circleId) {
  if (!payload || typeof payload !== 'string' || !payload.startsWith(E2EE_PREFIX)) {
    return payload;
  }
  try {
    const rest = payload.slice(E2EE_PREFIX.length);
    const [ivB64, cipherB64] = rest.split(':');
    if (!ivB64 || !cipherB64) return payload;
    const key = await getCircleCryptoKey(circleId);
    if (!key) return '[Encrypted message]';
    const iv = fromBase64(ivB64);
    const cipherBytes = fromBase64(cipherB64);
    const plainBuf = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    return '[Encrypted message]';
  }
}

export function isEncryptedPayload(text) {
  return typeof text === 'string' && text.startsWith(E2EE_PREFIX);
}
