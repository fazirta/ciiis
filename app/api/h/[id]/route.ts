import { isi, jalur } from "@/lib/server/api";
import { acaraPengelola, hapusAcara, kunciLayar, UbahAcara, ubahAcara } from "@/lib/server/hajatan";

type Ctx = RouteContext<"/api/h/[id]">;
const kunci = (req: Request) => req.headers.get("x-kunci");

export const GET = jalur<Ctx>(async (req, ctx) => {
  const { sidik: _, ...acara } = await acaraPengelola((await ctx.params).id, kunci(req));
  return { acara, layar: kunciLayar(acara.id) };
});

export const PATCH = jalur<Ctx>(async (req, ctx) =>
  ubahAcara((await ctx.params).id, kunci(req), await isi(req, UbahAcara)),
);

export const DELETE = jalur<Ctx>(async (req, ctx) => hapusAcara((await ctx.params).id, kunci(req)));
