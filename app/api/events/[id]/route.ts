import { parseBody, handler } from "@/lib/server/api";
import { eventForHost, deleteEvent, screenKey, EventPatch, updateEvent } from "@/lib/server/events";

type Ctx = RouteContext<"/api/events/[id]">;
const key = (req: Request) => req.headers.get("x-key");

export const GET = handler<Ctx>(async (req, ctx) => {
  const { hash: _, ...event } = await eventForHost((await ctx.params).id, key(req));
  return { event, screen: screenKey(event.id) };
});

export const PATCH = handler<Ctx>(async (req, ctx) =>
  updateEvent((await ctx.params).id, key(req), await parseBody(req, EventPatch)),
);

export const DELETE = handler<Ctx>(async (req, ctx) => deleteEvent((await ctx.params).id, key(req)));
