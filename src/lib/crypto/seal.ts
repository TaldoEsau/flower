import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12;

function encryptionKey(): Buffer {
  const hex = process.env.GIFT_ENCRYPTION_KEY?.trim();
  if (!hex || !/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new Error(
      "GIFT_ENCRYPTION_KEY inválida. Use 64 caracteres hex (32 bytes). Veja .env.example.",
    );
  }
  return Buffer.from(hex, "hex");
}

export type SealedBox = {
  sealed: string;
  iv: string;
};

export function sealJson<T>(value: T): SealedBox {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGO, encryptionKey(), iv);
  const plaintext = Buffer.from(JSON.stringify(value), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    sealed: Buffer.concat([encrypted, tag]).toString("base64"),
    iv: iv.toString("base64"),
  };
}

export function unsealJson<T>(sealed: string, iv: string): T {
  const raw = Buffer.from(sealed, "base64");
  if (raw.length <= 16) throw new Error("Payload selado inválido.");
  const data = raw.subarray(0, raw.length - 16);
  const tag = raw.subarray(raw.length - 16);
  const decipher = createDecipheriv(ALGO, encryptionKey(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8")) as T;
}
