import { store } from "@/lib/server/store";
import { readStoredFile, localStore, verifyUrl, writeStoredFile } from "@/lib/server/store-local";

const reject = (status: number) => new Response(null, { status });
type Ctx = RouteContext<"/api/files/[...key]">;

export async function GET(req: Request, ctx: Ctx) {
  const key = (await ctx.params).key.map(decodeURIComponent).join("/");
  if (store !== localStore || !verifyUrl("GET", key, new URL(req.url).searchParams)) return reject(403);
  const content = await readStoredFile(key);
  if (!content) return reject(404);
  return new Response(new Uint8Array(content), {
    headers: {
      "content-type": key.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream",
      "cache-control": "private, max-age=7200",
    },
  });
}

export async function PUT(req: Request, ctx: Ctx) {
  const key = (await ctx.params).key.map(decodeURIComponent).join("/");
  const q = new URL(req.url).searchParams;
  if (store !== localStore || !verifyUrl("PUT", key, q)) return reject(403);
  const content = new Uint8Array(await req.arrayBuffer());
  if (content.length !== Number(q.get("size"))) return reject(400);
  await writeStoredFile(key, content);
  return reject(200);
}
