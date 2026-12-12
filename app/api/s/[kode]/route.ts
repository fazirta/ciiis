import { z } from "zod";
import { batasi, isi, jalur } from "@/lib/server/api";
import { balasSebelahan, bukaSebelahan, hapusSebelahan, isiSebelahan, Ukuran } from "@/lib/server/sebelahan";

type Ctx = RouteContext<"/api/s/[kode]">;

async function buka(req: Request, ctx: Ctx) {
  const { kode } = await ctx.params;
  return { kode, info: await bukaSebelahan(kode, req.headers.get("x-akses")) };
}

export const GET = jalur<Ctx>(async (req, ctx) => {
  const { kode, info } = await buka(req, ctx);
  return { habis: info.habis, ...(await isiSebelahan(kode)) };
});

export const POST = jalur<Ctx>(async (req, ctx) => {
  batasi(req, "s-balas", 120, 3600);
  const { kode } = await buka(req, ctx);
  const { ukuran } = await isi(req, z.object({ ukuran: Ukuran }));
  return { unggah: await balasSebelahan(kode, ukuran) };
});

export const DELETE = jalur<Ctx>(async (req, ctx) => {
  const { kode } = await buka(req, ctx);
  await hapusSebelahan(kode);
});
