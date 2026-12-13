import type { MetadataRoute } from "next";
import { ALAMAT } from "@/lib/alamat";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/alat/"] },
    sitemap: `${ALAMAT}/sitemap.xml`,
  };
}
