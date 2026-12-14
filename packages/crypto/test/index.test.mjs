import assert from "node:assert/strict";
import { createCipheriv, randomBytes } from "node:crypto";
import { test } from "node:test";
import { decryptSecret, encryptSecret } from "../src/index.ts";

const master = randomBytes(32);
process.env.ENVCOVE_MASTER_KEY = master.toString("base64");

const context = { environmentId: "fixture-environment", key: "EXAMPLE" };
const value = "valor de teste";

test("cifra novos valores e verifica o contexto", () => {
  const encrypted = encryptSecret(value, context);
  assert.equal(decryptSecret({ ...encrypted, ...context }), value);
  assert.throws(() => decryptSecret({ ...encrypted, ...context, key: "OTHER" }));
  assert.throws(() => decryptSecret({ ...encrypted, ...context, environmentId: "another-environment" }));
  assert.throws(() => decryptSecret({ ...encrypted, ...context, authTag: "v2:AAAA" }));
  assert.notEqual(encryptSecret(value, context).iv, encrypted.iv);
});

test("continua lendo valores com o formato anterior", () => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", master, iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  assert.equal(decryptSecret({
    ...context,
    encryptedValue: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
  }), value);
});
