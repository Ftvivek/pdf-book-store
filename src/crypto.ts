// src/crypto.ts

// This function derives a secret key from the user's JWT.
// This is a simple, stateless way to get a user-specific key.
async function getKey(token: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(token),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode('a-secure-static-salt'), // A static salt is acceptable here
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

// Encrypts data (as an ArrayBuffer) using the derived key
export async function encryptData(data: ArrayBuffer, token: string): Promise<ArrayBuffer> {
  const key = await getKey(token);
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // Generate a random Initialization Vector
  const encryptedContent = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv },
    key,
    data
  );

  // Combine IV and encrypted data into one buffer for easy storage
  const combined = new Uint8Array(iv.length + encryptedContent.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encryptedContent), iv.length);
  return combined.buffer;
}

// Decrypts the combined buffer
export async function decryptData(combinedBuffer: ArrayBuffer, token: string): Promise<ArrayBuffer> {
  const key = await getKey(token);
  const iv = combinedBuffer.slice(0, 12);
  const encryptedContent = combinedBuffer.slice(12);

  return window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    key,
    encryptedContent
  );
}