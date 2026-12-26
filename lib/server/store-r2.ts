import { AwsClient } from "aws4fetch";
import type { StoredFile, ObjectStore } from "./store";

type Options = { accountId: string; bucket: string; accessKeyId: string; secretAccessKey: string };

const TWO_HOURS = "7200";
const CACHE_CONTROL = "private, max-age=7200";
const hourStart = () => `${new Date().toISOString().slice(0, 13).replace(/[-:]/g, "")}0000Z`;
const unescape = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

export function parseList(xml: string): { files: StoredFile[]; cursor: string | null } {
  const files = Array.from(xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g), ([, item]) => {
    const field = (tag: string) => item.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1] ?? "";
    return {
      key: unescape(field("Key")),
      size: Number(field("Size")),
      modifiedAt: Date.parse(field("LastModified")),
    };
  });
  return { files, cursor: xml.match(/<NextContinuationToken>([^<]*)</)?.[1] ?? null };
}

export function r2({ accountId, bucket, ...credentials }: Options): ObjectStore {
  const client = new AwsClient({ ...credentials, service: "s3", region: "auto" });
  const base = `https://${accountId}.r2.cloudflarestorage.com/${bucket}`;
  const url = (key: string) => `${base}/${key}`;
  const ensureOk = (r: Response) => {
    if (!r.ok) throw new Error(`R2 responded with ${r.status}`);
    return r;
  };
  return {
    async put(key, body, type) {
      const headers = { "content-type": type, "content-length": String(Buffer.byteLength(body)) };
      ensureOk(await client.fetch(url(key), { method: "PUT", body, headers }));
    },
    async read(key) {
      const r = await client.fetch(url(key));
      return r.status === 404 ? null : ensureOk(r).text();
    },
    async list(prefix) {
      const all: StoredFile[] = [];
      let cursor: string | null = null;
      do {
        const listUrl = new URL(base);
        listUrl.searchParams.set("list-type", "2");
        listUrl.searchParams.set("prefix", prefix);
        if (cursor) listUrl.searchParams.set("continuation-token", cursor);
        const result = parseList(await ensureOk(await client.fetch(listUrl)).text());
        all.push(...result.files);
        cursor = result.cursor;
      } while (cursor);
      return all;
    },
    async remove(keys) {
      for (let i = 0; i < keys.length; i += 25)
        await Promise.all(
          keys.slice(i, i + 25).map(async (k) => ensureOk(await client.fetch(url(k), { method: "DELETE" }))),
        );
    },
    async uploadUrl(key, type, size) {
      const headers = { "content-type": type, "cache-control": CACHE_CONTROL };
      const r = await client.sign(`${url(key)}?X-Amz-Expires=600`, {
        method: "PUT",
        headers: { ...headers, "content-length": String(size) },
        aws: { signQuery: true, allHeaders: true },
      });
      return { url: r.url, headers };
    },
    async downloadUrl(key) {
      const r = await client.sign(`${url(key)}?X-Amz-Expires=${TWO_HOURS}`, {
        aws: { signQuery: true, datetime: hourStart() },
      });
      return r.url;
    },
  };
}
