import { batasi, isi, jalur } from "@/lib/server/api";
import { daftarStrip, terimaStrip, UnggahStrip } from "@/lib/server/hajatan";

type Ctx = RouteContext<"/api/h/[id]/foto">;

export const GET = jalur<Ctx>(async (req, ctx) =>
  daftarStrip((await ctx.params).id, req.headers.get("x-kunci")),
);

export const POST = jalur<Ctx>(async (req, ctx) => {
  batasi(req, "h-foto", 300, 3600);
  return terimaStrip((await ctx.params).id, await isi(req, UnggahStrip));
});
