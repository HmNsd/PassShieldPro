import type {
  EncryptedFieldPayload,
  SecurityEnvelope,
  SecuritySetupInput,
} from "@/types";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const DEFAULT_ITERATIONS = 600_000;

function toBase64(bytes: Uint8Array) {
  if (typeof window === "undefined") {
    return Buffer.from(bytes).toString("base64");
  }

  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return window.btoa(binary);
}

function fromBase64(value: string) {
  if (typeof window === "undefined") {
    return new Uint8Array(Buffer.from(value, "base64"));
  }

  const binary = window.atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function generateSalt(length = 16) {
  const salt = crypto.getRandomValues(new Uint8Array(length));
  return toBase64(salt);
}

export async function derivePasswordVerifier(
  password: string,
  salt: string,
  iterations = DEFAULT_ITERATIONS,
) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromBase64(salt),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );

  return toBase64(new Uint8Array(bits));
}

export function generateRecoveryKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return (
    toBase64(bytes)
      .replace(/\+/g, "")
      .replace(/\//g, "")
      .replace(/=+$/g, "")
      .match(/.{1,4}/g)
      ?.join("-") ?? ""
  );
}

export async function deriveWrappingKey(
  password: string,
  salt: string,
  iterations = DEFAULT_ITERATIONS,
) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: fromBase64(salt),
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function generateVaultKey() {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
}

export async function exportVaultKey(key: CryptoKey) {
  const raw = await crypto.subtle.exportKey("raw", key);
  return toBase64(new Uint8Array(raw));
}

export async function importVaultKey(encoded: string) {
  return crypto.subtle.importKey("raw", fromBase64(encoded), "AES-GCM", true, [
    "encrypt",
    "decrypt",
  ]);
}

export async function wrapVaultKey(rawVaultKey: string, wrappingKey: CryptoKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    wrappingKey,
    fromBase64(rawVaultKey),
  );

  return {
    cipherText: toBase64(new Uint8Array(cipherBuffer)),
    iv: toBase64(iv),
  };
}

export async function unwrapVaultKey(payload: EncryptedFieldPayload, wrappingKey: CryptoKey) {
  const raw = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(payload.iv) },
    wrappingKey,
    fromBase64(payload.cipherText),
  );

  return importVaultKey(toBase64(new Uint8Array(raw)));
}

export async function encryptField(
  value: string,
  vaultKey: CryptoKey,
): Promise<EncryptedFieldPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    vaultKey,
    textEncoder.encode(value),
  );

  return {
    cipherText: toBase64(new Uint8Array(encrypted)),
    iv: toBase64(iv),
  };
}

export async function decryptField(payload: EncryptedFieldPayload, vaultKey: CryptoKey) {
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(payload.iv) },
    vaultKey,
    fromBase64(payload.cipherText),
  );

  return textDecoder.decode(decrypted);
}

export async function createSecurityEnvelope(masterPassword: string) {
  const masterKeySalt = generateSalt();
  const masterPasswordVerifierSalt = generateSalt();
  const recoveryKeySalt = generateSalt();
  const recoveryKey = generateRecoveryKey();
  const vaultKey = await generateVaultKey();
  const rawVaultKey = await exportVaultKey(vaultKey);
  const masterWrappingKey = await deriveWrappingKey(masterPassword, masterKeySalt);
  const masterPasswordVerifierHash = await derivePasswordVerifier(
    masterPassword,
    masterPasswordVerifierSalt,
  );
  const recoveryWrappingKey = await deriveWrappingKey(recoveryKey, recoveryKeySalt);
  const wrappedByMaster = await wrapVaultKey(rawVaultKey, masterWrappingKey);
  const wrappedByRecovery = await wrapVaultKey(rawVaultKey, recoveryWrappingKey);

  const envelope: SecuritySetupInput = {
    masterKeySalt,
    masterKeyIterations: DEFAULT_ITERATIONS,
    masterPasswordVerifierSalt,
    masterPasswordVerifierHash,
    wrappedVaultKey: wrappedByMaster.cipherText,
    wrappedVaultKeyIv: wrappedByMaster.iv,
    recoveryKeySalt,
    recoveryKeyIterations: DEFAULT_ITERATIONS,
    recoveryWrappedVaultKey: wrappedByRecovery.cipherText,
    recoveryWrappedVaultKeyIv: wrappedByRecovery.iv,
  };

  return { envelope, recoveryKey, vaultKey };
}

export async function unlockVaultWithMasterPassword(
  masterPassword: string,
  envelope: SecurityEnvelope,
) {
  const wrappingKey = await deriveWrappingKey(
    masterPassword,
    envelope.masterKeySalt,
    envelope.masterKeyIterations,
  );

  return unwrapVaultKey(
    {
      cipherText: envelope.wrappedVaultKey,
      iv: envelope.wrappedVaultKeyIv,
    },
    wrappingKey,
  );
}

export async function createMasterPasswordRewrap(masterPassword: string, vaultKey: CryptoKey) {
  const masterKeySalt = generateSalt();
  const masterPasswordVerifierSalt = generateSalt();
  const rawVaultKey = await exportVaultKey(vaultKey);
  const masterWrappingKey = await deriveWrappingKey(masterPassword, masterKeySalt);
  const masterPasswordVerifierHash = await derivePasswordVerifier(
    masterPassword,
    masterPasswordVerifierSalt,
  );
  const wrapped = await wrapVaultKey(rawVaultKey, masterWrappingKey);

  return {
    masterKeySalt,
    masterKeyIterations: DEFAULT_ITERATIONS,
    masterPasswordVerifierSalt,
    masterPasswordVerifierHash,
    wrappedVaultKey: wrapped.cipherText,
    wrappedVaultKeyIv: wrapped.iv,
  };
}

export async function createRecoveryKeyRewrap(vaultKey: CryptoKey) {
  const recoveryKeySalt = generateSalt();
  const recoveryKey = generateRecoveryKey();
  const rawVaultKey = await exportVaultKey(vaultKey);
  const recoveryWrappingKey = await deriveWrappingKey(recoveryKey, recoveryKeySalt);
  const wrapped = await wrapVaultKey(rawVaultKey, recoveryWrappingKey);

  return {
    recoveryKey,
    recoveryKeySalt,
    recoveryKeyIterations: DEFAULT_ITERATIONS,
    recoveryWrappedVaultKey: wrapped.cipherText,
    recoveryWrappedVaultKeyIv: wrapped.iv,
  };
}
