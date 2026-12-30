import type { NextConfig } from "next";

const REQUIRED = {
  NEXT_PUBLIC_SITE_URL: /^https:\/\/[^/]+$/,
  NEXT_PUBLIC_CONTACT_EMAIL: /^\S+@\S+$/,
  R2_ACCOUNT_ID: /^[0-9a-f]{32}$/,
};
if (process.env.VERCEL)
  for (const [name, format] of Object.entries(REQUIRED))
    if (!format.test(process.env[name] ?? "")) throw new Error(`${name} is missing or invalid`);

const posthog = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
if (posthog && !/^phc_\w+$/.test(posthog))
  throw new Error("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN has to be the project token, which starts with phc_");

const dev = process.env.NODE_ENV !== "production";
const r2 = process.env.R2_ACCOUNT_ID ? ` https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : "";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${r2}`,
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self' blob:${dev ? " ws:" : ""}${r2}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  outputFileTracingExcludes: { "/*": ["./.data/**/*"] },
  images: {
    loader: "custom",
    loaderFile: "./lib/sample-loader.ts",
    imageSizes: [160, 320],
    deviceSizes: [480, 640, 960],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  rewrites: async () =>
    posthog ? [{ source: "/api/tally", destination: "https://eu.i.posthog.com/i/v1/analytics/events" }] : [],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        {
          key: "Permissions-Policy",
          value: "camera=(self), microphone=(), geolocation=()",
        },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
  ],
};

export default nextConfig;
