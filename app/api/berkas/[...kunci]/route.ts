import { gudang } from "@/lib/server/gudang";
import { bacaBerkas, lokal, periksaTautan, tulisBerkas } from "@/lib/server/gudang-lokal";

const tolak = (status: number) => new Response(null, { status });
type Ctx = RouteContext<"/api/berkas/[...kunci]">;

export async function GET(req: Request, ctx: Ctx) {
  const kunci = (await ctx.params).kunci.map(decodeURIComponent).join("/");
  if (gudang !== lokal || !periksaTautan("GET", kunci, new URL(req.url).searchParams)) return tolak(403);
  const isi = await bacaBerkas(kunci);
  if (!isi) return tolak(404);
  return new Response(new Uint8Array(isi), {
    headers: {
      "content-type": kunci.endsWith(".jpg") ? "image/jpeg" : "application/octet-stream",
      "cache-control": "private, max-age=7200",
    },
  });
}

export async function PUT(req: Request, ctx: Ctx) {
  const kunci = (await ctx.params).kunci.map(decodeURIComponent).join("/");
  const q = new URL(req.url).searchParams;
  if (gudang !== lokal || !periksaTautan("PUT", kunci, q)) return tolak(403);
  const isi = new Uint8Array(await req.arrayBuffer());
  if (isi.length !== Number(q.get("u"))) return tolak(400);
  await tulisBerkas(kunci, isi);
  return tolak(200);
}
