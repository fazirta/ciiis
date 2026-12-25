import { notify } from "@/components/ui/toaster";

export async function shareLink(text: string, url: string) {
  if (navigator.share) {
    try {
      await navigator.share({ text, url });
      return true;
    } catch (e) {
      if ((e as Error).name === "AbortError") return false;
    }
  }
  return copyLink(url);
}

export async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    notify("Link disalin.");
    return true;
  } catch {
    notify("Gagal menyalin. Salin manual dari kolom alamat ya.");
    return false;
  }
}

export const whatsAppLink = (text: string, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
