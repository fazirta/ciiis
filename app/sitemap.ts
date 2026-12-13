import type { MetadataRoute } from "next";
import { ALAMAT } from "@/lib/alamat";
import { DAFTAR_FRAME } from "@/lib/frame";

const HALAMAN = [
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
  return [...HALAMAN, ...DAFTAR_FRAME.map((f) => `/frame/${f.id}`)].map((x) => ({ url: ALAMAT + x }));
}
