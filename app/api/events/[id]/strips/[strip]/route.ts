import { z } from "zod";
import { parseBody, handler } from "@/lib/server/api";
import { StripSubmission, recordStrip, deleteStrip, setStripHidden } from "@/lib/server/events";

type Ctx = RouteContext<"/api/events/[id]/strips/[strip]">;
const key = (req: Request) => req.headers.get("x-key");

export const PUT = handler<Ctx>(async (req, ctx) => {
  const { id, strip } = await ctx.params;
  await recordStrip(id, strip, key(req), await parseBody(req, StripSubmission));
});

export const PATCH = handler<Ctx>(async (req, ctx) => {
  const { id, strip } = await ctx.params;
  const { hidden } = await parseBody(req, z.object({ hidden: z.boolean() }));
  await setStripHidden(id, strip, key(req), hidden);
});

export const DELETE = handler<Ctx>(async (req, ctx) => {
  const { id, strip } = await ctx.params;
  await deleteStrip(id, strip, key(req));
});
