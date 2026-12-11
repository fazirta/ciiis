"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SAMBUNG, type IdSambung } from "@/lib/naskah";
import { catatPeran } from "@/lib/peran";
import { buatSambungan } from "@/lib/sebelahan";
import { simpanTautan } from "@/lib/simpanan";
import { AmbilBagian } from "./ambil-bagian";

export function BikinSambungan() {
  const router = useRouter();
  const minta = useSearchParams().get("naskah");
  const sambung = (minta && minta in SAMBUNG ? minta : "kangen") as IdSambung;
  return (
    <AmbilBagian
      sambung={sambung}
      sisi={0}
      lawan={null}
      tutup={() => router.push("/sebelahan")}
      kirim={async (bagian, maju) => {
        const { kode, kunci, habis } = await buatSambungan(sambung, bagian, maju);
        const alamat = `/s/${kode}#${kunci}`;
        catatPeran(kode, 0);
        await simpanTautan({
          kunci: kode,
          jenis: "sebelahan",
          nama: `Sebelahan, ${SAMBUNG[sambung].nama}`,
          alamat,
          dibuat: Date.now(),
          habis,
        });
        router.push(alamat);
      }}
    />
  );
}
