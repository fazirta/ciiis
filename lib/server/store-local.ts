import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { StoredFile, ObjectStore } from "./store";
import { sign, DATA_DIR, safeEqual } from "./secret";

const KEY_PATTERN = /^[a-z]+\/[\w~.-]+(\/[\w~.-]+)*$/;
const root = join(DATA_DIR, "files");
const fold = (key: string) => key.replace(/[^/]{200}(?=[^/])/g, "$&+/");
const unfold = (key: string) => key.replaceAll("+/", "");
const pathFor = (key: string) => {
  if (!KEY_PATTERN.test(key) || key.split("/").includes("..")) throw new Error("Invalid key");
  return join(root, fold(key));
};

async function walk(folder: string, prefix: string): Promise<StoredFile[]> {
  const entries = await readdir(folder, { withFileTypes: true }).catch(() => []);
  const results = await Promise.all(
    entries.map(async (entry) => {
      const path = join(folder, entry.name);
      if (entry.isDirectory()) return walk(path, `${prefix}${entry.name}/`);
      const info = await stat(path);
      return [{ key: unfold(prefix + entry.name), size: info.size, modifiedAt: info.mtimeMs }];
    }),
  );
  return results.flat();
}

const HOUR = 3600;
const now = () => Math.floor(Date.now() / 1000);

export const localStore: ObjectStore = {
  async put(key, body) {
    await mkdir(dirname(pathFor(key)), { recursive: true });
    await writeFile(pathFor(key), body);
  },
  read: (key) => readFile(pathFor(key), "utf8").catch(() => null),
  async list(prefix) {
    const cut = prefix.lastIndexOf("/") + 1;
    const folder = prefix.slice(0, cut);
    const all = await walk(join(root, folder), folder);
    return all.filter((file) => file.key.startsWith(prefix)).sort((a, b) => (a.key < b.key ? -1 : 1));
  },
  async remove(keys) {
    await Promise.all(keys.map((k) => rm(pathFor(k), { force: true })));
  },
  async uploadUrl(key, kind, size) {
    const expiresAt = now() + 600;
    return {
      url: `/api/files/${key}?expires=${expiresAt}&size=${size}&token=${sign("PUT", key, expiresAt, size)}`,
      headers: { "content-type": kind },
    };
  },
  async downloadUrl(key) {
    const expiresAt = (Math.floor(now() / HOUR) + 3) * HOUR;
    return `/api/files/${key}?expires=${expiresAt}&token=${sign("GET", key, expiresAt, "")}`;
  },
};

export function verifyUrl(method: "GET" | "PUT", key: string, q: URLSearchParams) {
  const [expiresAt, size] = [q.get("expires") ?? "", q.get("size") ?? ""];
  return Number(expiresAt) > now() && safeEqual(q.get("token") ?? "", sign(method, key, expiresAt, size));
}
export const writeStoredFile = async (key: string, body: Uint8Array) => {
  await mkdir(dirname(pathFor(key)), { recursive: true });
  await writeFile(pathFor(key), body);
};
export const readStoredFile = (key: string) => readFile(pathFor(key)).catch(() => null);
