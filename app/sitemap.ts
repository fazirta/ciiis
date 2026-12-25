import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { FRAME_LIST } from "@/lib/frames";

const PAGES = [
  "",
  "/foto",
  "/frame",
  "/frame/buat",
  "/sebelahan",
  "/hajatan",
  "/photobooth-ldr",
  "/photobox-online",
  "/bantuan",
  "/privasi",
  "/ketentuan",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGES, ...FRAME_LIST.map((f) => `/frame/${f.id}`)].map((x) => ({ url: SITE_URL + x }));
}
