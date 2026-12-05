"use client";

import { useSyncExternalStore } from "react";
import { Lembar } from "@/components/ui/lembar";
import { Pilihan, Sakelar } from "@/components/ui/isian";
import { DURASI, useAtur, type Durasi } from "@/lib/atur";
import { suaraIndonesia } from "@/lib/suara";

const dengarSuara = (f: () => void) => {
  if (typeof speechSynthesis === "undefined") return () => {};
  speechSynthesis.addEventListener?.("voiceschanged", f);
  return () => speechSynthesis.removeEventListener?.("voiceschanged", f);
};
const useAdaSuara = () =>
  useSyncExternalStore(
    dengarSuara,
    () => suaraIndonesia() !== null,
    () => false,
  );

export function AturKamera({
  buka,
  tutup,
  depan,
  senter,
  ubahSenter,
  adegan,
}: {
  buka: boolean;
  tutup: () => void;
  depan: boolean;
  senter: { bisa: boolean; nyala: boolean };
  ubahSenter: (b: boolean) => void;
  adegan?: { aktif: boolean; ubah: (b: boolean) => void };
}) {
  const a = useAtur();
  const adaSuara = useAdaSuara();
  return (
    <Lembar buka={buka} tutup={tutup} judul="Atur kamera">
      <div className="flex items-center justify-between gap-4 pb-3">
        <span className="font-bold">Hitung mundur</span>
        <Pilihan
          label="Hitung mundur"
          pilihan={DURASI.map((d) => ({ id: String(d), nama: `${d} dtk` }))}
          nilai={String(a.hitung)}
          ubah={(d) => a.ubah({ hitung: Number(d) as Durasi })}
        />
      </div>
      <div className="divide-y-2 divide-abu">
        <Sakelar
          label="Jepret berurutan"
          keterangan="Sekali tekan langsung empat foto"
          aktif={a.berurutan}
          ubah={(berurutan) => a.ubah({ berurutan })}
        />
        {adegan ? (
          <Sakelar
            label="Gambar adegan"
            keterangan="Lalat, balon kata, dan benda lain yang ikut masuk foto"
            aktif={adegan.aktif}
            ubah={adegan.ubah}
          />
        ) : null}
        {adaSuara ? (
          <Sakelar
            label="Bacakan aba-aba"
            keterangan="Enak kalau HP-nya ditaruh agak jauh"
            aktif={a.bacakan}
            ubah={(bacakan) => a.ubah({ bacakan })}
          />
        ) : null}
        <Sakelar label="Bunyi hitung mundur" aktif={a.bunyi} ubah={(bunyi) => a.ubah({ bunyi })} />
        {depan ? (
          <>
            <Sakelar
              label="Lampu layar"
              keterangan="Layar jadi putih terang buat menerangi muka"
              aktif={a.lampu}
              ubah={(lampu) => a.ubah({ lampu })}
            />
            <Sakelar
              label="Seperti cermin"
              keterangan="Matikan kalau tulisan di bajumu terbalik"
              aktif={a.cermin}
              ubah={(cermin) => a.ubah({ cermin })}
            />
          </>
        ) : senter.bisa ? (
          <Sakelar label="Lampu senter" aktif={senter.nyala} ubah={ubahSenter} />
        ) : null}
      </div>
    </Lembar>
  );
}
