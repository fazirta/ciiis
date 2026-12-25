import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const DATA_DIR = join(process.cwd(), ".data");

let cached: string | undefined;
function secret() {
  if (cached) return cached;
  const env = process.env.SIGNING_SECRET || process.env.R2_SECRET_ACCESS_KEY;
  if (env) return (cached = env);
  const path = join(DATA_DIR, "secret");
  try {
    cached = readFileSync(path, "utf8");
  } catch {
    cached = randomBytes(32).toString("hex");
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(path, cached, { mode: 0o600 });
  }
  return cached;
}

export const sign = (...parts: (string | number)[]) =>
  createHmac("sha256", secret()).update(parts.join("\n")).digest("base64url").slice(0, 32);

export const hash = (s: string) => createHash("sha256").update(s).digest("base64url");

export function safeEqual(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export const randomCode = (n: number) =>
  Array.from(randomBytes(n * 2))
    .filter((b) => b < 248)
    .slice(0, n)
    .map((b) => ALPHABET[b % ALPHABET.length])
    .join("")
    .padEnd(n, ALPHABET[Date.now() % ALPHABET.length]);
