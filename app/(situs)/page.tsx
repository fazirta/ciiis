import { Kepala } from "@/components/situs/kepala";
import { Kaki } from "@/components/situs/kaki";
import { Panggung } from "@/components/beranda/panggung";
import { Tautan } from "@/components/ui/tombol";

export default function Page() {
  return (
    <>
      <Kepala nada="latar" />
      <main>
        <section className="relative flex min-h-svh flex-col overflow-hidden bg-latar pt-18 text-white md:h-svh md:max-h-240 md:min-h-160 md:pt-22">
          <div className="relative z-10 px-5 pt-4 md:px-10 md:pt-[5svh]">
            <h1 className="text-[15.5vw] md:text-[min(7.6vw,14.5svh)]">
              Pas foto,
              <br />
              tapi boleh
              <br />
              ketawa.
            </h1>
            <p className="mt-4 max-w-88 text-[17px] leading-snug font-semibold text-pada-latar md:mt-5 md:max-w-92 md:text-lg">
              Photobooth di browser HP. Pilih naskahnya, ikuti empat aba-aba, simpan stripnya. Gratis dan
              tanpa daftar.
            </p>
            <div className="mt-5 flex gap-2.5 md:mt-6">
              <Tautan href="/foto" ragam="terang" ukuran="besar">
                Mulai foto
              </Tautan>
              <Tautan href="/frame" ragam="garis" ukuran="besar">
                Lihat frame
              </Tautan>
            </div>
          </div>
          <Panggung />
        </section>
      </main>
      <Kaki />
    </>
  );
}
