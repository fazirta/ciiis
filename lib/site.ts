const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (vercel ? `https://${vercel}` : `http://localhost:${process.env.PORT ?? 3000}`);

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

export const AUTHOR = { name: "Muhammad Fazil Tirtana", url: "https://faziltirtana.com" };
export const GITHUB_URL = "https://github.com/fazirta";
