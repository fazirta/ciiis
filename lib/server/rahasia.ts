import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const FOLDER = join(process.cwd(), ".data");

let simpanan: string | undefined;
function rahasia() {
  if (simpanan) return simpanan;
  const env = process.env.RAHASIA || process.env.R2_SECRET_ACCESS_KEY;
  if (env) return (simpanan = env);
  const jalur = join(FOLDER, "rahasia");
  try {
    simpanan = readFileSync(jalur, "utf8");
  } catch {
    simpanan = randomBytes(32).toString("hex");
    mkdirSync(FOLDER, { recursive: true });
    writeFileSync(jalur, simpanan, { mode: 0o600 });
  }
  return simpanan;
}

export const cap = (...isi: (string | number)[]) =>
  createHmac("sha256", rahasia()).update(isi.join("\n")).digest("base64url").slice(0, 32);

export const sidik = (s: string) => createHash("sha256").update(s).digest("base64url");

export function samaKah(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}

const HURUF = "abcdefghjkmnpqrstuvwxyz23456789";
export const kodeAcak = (n: number) =>
  Array.from(randomBytes(n * 2))
    .filter((b) => b < 248)
    .slice(0, n)
    .map((b) => HURUF[b % HURUF.length])
    .join("")
    .padEnd(n, HURUF[Date.now() % HURUF.length]);
