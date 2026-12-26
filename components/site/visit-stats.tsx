"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { redactUrl } from "@/lib/redact-url";

const redact = <T extends { url: string }>(event: T): T => ({ ...event, url: redactUrl(event.url) });

export const VisitStats = () => (
  <>
    <Analytics beforeSend={redact} />
    <SpeedInsights beforeSend={redact} />
  </>
);
