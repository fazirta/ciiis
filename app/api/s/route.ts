import { z } from "zod";
import { batasi, isi, jalur } from "@/lib/server/api";
import { Akses, buatSebelahan, Ukuran } from "@/lib/server/sebelahan";

const Buat = z.object({ akses: Akses, ukuran: Ukuran });

export const POST = jalur(async (req) => {
  batasi(req, "s", 60, 3600);
  const { akses, ukuran } = await isi(req, Buat);
  return buatSebelahan(akses, ukuran);
});
