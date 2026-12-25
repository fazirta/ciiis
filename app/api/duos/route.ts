import { z } from "zod";
import { rateLimit, parseBody, handler } from "@/lib/server/api";
import { AccessToken, createDuo, Size } from "@/lib/server/duos";

const CreateInput = z.object({ accessToken: AccessToken, size: Size });

export const POST = handler(async (req) => {
  rateLimit(req, "create-duo", 60, 3600);
  const { accessToken, size } = await parseBody(req, CreateInput);
  return createDuo(accessToken, size);
});
