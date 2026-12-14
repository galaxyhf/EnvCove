import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

type SecretContext = { environmentId: string; key: string };

const contextBytes = ({ environmentId, key }: SecretContext) =>
  Buffer.from(JSON.stringify([environmentId, key]), "utf8");

export type EncryptedSecret = {
  encryptedValue: string;
  iv: string;
  authTag: string;
};

function masterKey(): Buffer {
  const encoded = process.env.ENVCOVE_MASTER_KEY;
  if (!encoded) throw new Error("ENVCOVE_MASTER_KEY is not configured");
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32 || key.toString("base64") !== encoded)
    throw new Error("ENVCOVE_MASTER_KEY must be 32 bytes encoded as base64");
  return key;
}

export function encryptSecret(value: string, context: SecretContext): EncryptedSecret {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", masterKey(), iv, { authTagLength: 16 });
  cipher.setAAD(contextBytes(context));
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  return {
    encryptedValue: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    authTag: `v2:${cipher.getAuthTag().toString("base64")}`,
  };
}

export function decryptSecret(secret: EncryptedSecret & SecretContext): string {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    masterKey(),
    Buffer.from(secret.iv, "base64"),
    { authTagLength: 16 },
  );
  const bound = secret.authTag.startsWith("v2:");
  if (bound) decipher.setAAD(contextBytes(secret));
  decipher.setAuthTag(Buffer.from(bound ? secret.authTag.slice(3) : secret.authTag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(secret.encryptedValue, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
