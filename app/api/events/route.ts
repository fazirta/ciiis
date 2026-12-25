import { rateLimit, parseBody, handler } from "@/lib/server/api";
import { createEvent, EventDraft } from "@/lib/server/events";

export const POST = handler(async (req) => {
  rateLimit(req, "create-event", 20, 3600);
  return createEvent(await parseBody(req, EventDraft));
});
