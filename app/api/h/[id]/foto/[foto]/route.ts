import { z } from "zod";
import { isi, jalur } from "@/lib/server/api";
import { CatatStrip, catatStrip, hapusStrip, sembunyikanStrip } from "@/lib/server/hajatan";

type Ctx = RouteContext<"/api/h/[id]/foto/[foto]">;
const kunci = (req: Request) => req.headers.get("x-kunci");

export const PUT = jalur<Ctx>(async (req, ctx) => {
  const { id, foto } = await ctx.params;
  await catatStrip(id, foto, kunci(req), await isi(req, CatatStrip));
});

export const PATCH = jalur<Ctx>(async (req, ctx) => {
  const { id, foto } = await ctx.params;
  const { sembunyi } = await isi(req, z.object({ sembunyi: z.boolean() }));
  await sembunyikanStrip(id, foto, kunci(req), sembunyi);
});

export const DELETE = jalur<Ctx>(async (req, ctx) => {
  const { id, foto } = await ctx.params;
  await hapusStrip(id, foto, kunci(req));
});
