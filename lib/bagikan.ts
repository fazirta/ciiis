import { kabari } from "@/components/ui/kabar";

export async function bagikanTautan(teks: string, url: string) {
  if (navigator.share) {
    try {
      await navigator.share({ text: teks, url });
      return true;
    } catch (e) {
      if ((e as Error).name === "AbortError") return false;
    }
  }
  return salinTautan(url);
}

export async function salinTautan(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    kabari("Link disalin.");
    return true;
  } catch {
    kabari("Gagal menyalin. Salin manual dari kolom alamat ya.");
    return false;
  }
}

export const tautanWa = (teks: string, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(`${teks} ${url}`)}`;
