import { batasi, isi, jalur } from "@/lib/server/api";
import { buatAcara, IsianAcara } from "@/lib/server/hajatan";

export const POST = jalur(async (req) => {
  batasi(req, "h", 20, 3600);
  return buatAcara(await isi(req, IsianAcara));
});
