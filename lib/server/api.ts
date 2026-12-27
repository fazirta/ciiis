import { z } from "zod";
import { store } from "./store";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export const respond = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

export const handler =
  <C>(f: (req: Request, ctx: C) => Promise<unknown>) =>
  async (req: Request, ctx: C) => {
    try {
      return respond((await f(req, ctx)) ?? { ok: true });
    } catch (e) {
      if (e instanceof HttpError) return respond({ message: e.message }, e.status);
      if (e instanceof z.ZodError) return respond({ message: "Data yang diisi belum lengkap." }, 400);
      console.error(e);
      return respond({ message: "Server lagi bermasalah. Coba lagi nanti ya." }, 500);
    }
  };

export async function parseBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    throw new HttpError(415, "Datanya nggak terbaca. Coba lagi.");
  const text = await req.text();
  if (text.length > 20_000) throw new HttpError(413, "Teksnya kepanjangan.");
  try {
    return schema.parse(JSON.parse(text));
  } catch (e) {
    if (e instanceof z.ZodError) throw e;
    throw new HttpError(400, "Datanya nggak terbaca. Coba lagi.");
  }
}

export function requireStore() {
  if (!store) throw new HttpError(503, "Fitur ini belum aktif di server.");
  return store;
}

const hits = new Map<string, number[]>();
export function rateLimit(req: Request, name: string, max: number, seconds: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${name}|${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => t > now - seconds * 1000);
  if (recent.length >= max)
    throw new HttpError(429, "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
}
