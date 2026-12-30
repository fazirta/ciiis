import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { FRAME_LIST } from "@/lib/frames";
import { sampleSize } from "@/lib/samples";

const PAGES = [
  "",
  "/foto",
  "/frame",
  "/frame/buat",
  "/sebelahan",
  "/hajatan",
  "/photobooth-bukber",
  "/photobooth-wisuda",
  "/photobooth-ulang-tahun",
  "/photobooth-nikahan",
  "/photobooth-ldr",
  "/photobox-online",
  "/bantuan",
  "/privasi",
  "/ketentuan",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: SITE_URL + path })),
    ...FRAME_LIST.map((f) => ({
      url: `${SITE_URL}/frame/${f.id}`,
      images: [`${SITE_URL}/samples/${sampleSize(f.id).w}/${f.id}.webp`],
    })),
  ];
}
