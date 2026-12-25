import { z } from "zod";
import { rateLimit, parseBody, handler } from "@/lib/server/api";
import { replyUpload, openDuo, deleteDuo, duoFiles, Size } from "@/lib/server/duos";

type Ctx = RouteContext<"/api/duos/[code]">;

async function open(req: Request, ctx: Ctx) {
  const { code } = await ctx.params;
  return { code, info: await openDuo(code, req.headers.get("x-access-token")) };
}

export const GET = handler<Ctx>(async (req, ctx) => {
  const { code, info } = await open(req, ctx);
  return { expiresAt: info.expiresAt, ...(await duoFiles(code)) };
});

export const POST = handler<Ctx>(async (req, ctx) => {
  rateLimit(req, "reply-duo", 120, 3600);
  const { code } = await open(req, ctx);
  const { size } = await parseBody(req, z.object({ size: Size }));
  return { upload: await replyUpload(code, size) };
});

export const DELETE = handler<Ctx>(async (req, ctx) => {
  const { code } = await open(req, ctx);
  await deleteDuo(code);
});
