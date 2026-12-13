import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Ciiis photobooth",
    short_name: "Ciiis",
    description: "Photobooth online yang ngasih tahu gayanya.",
    lang: "id",
    start_url: "/foto",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#db1514",
    categories: ["photo", "entertainment"],
    icons: [
      { src: "/ikon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/ikon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/ikon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
