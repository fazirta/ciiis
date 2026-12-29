import { rateLimit, parseBody, handler } from "@/lib/server/api";
import { listStrips, issueStripUpload, StripUpload } from "@/lib/server/events";

type Ctx = RouteContext<"/api/events/[id]/strips">;

export const GET = handler<Ctx>(async (req, ctx) => {
  const [key, sent, seen] = ["x-key", "x-sent", "x-version"].map((name) => req.headers.get(name));
  return listStrips((await ctx.params).id, key, sent, seen);
});

export const POST = handler<Ctx>(async (req, ctx) => {
  rateLimit(req, "add-strip", 300, 3600);
  return issueStripUpload((await ctx.params).id, await parseBody(req, StripUpload));
});
