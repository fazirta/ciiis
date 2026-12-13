const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const ALAMAT =
  process.env.NEXT_PUBLIC_ALAMAT ??
  (vercel ? `https://${vercel}` : `http://localhost:${process.env.PORT ?? 3000}`);

export const KONTAK = process.env.NEXT_PUBLIC_KONTAK ?? "";
