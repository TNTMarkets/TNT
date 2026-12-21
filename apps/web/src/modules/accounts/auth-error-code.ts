import { z } from "zod";

const authErrorSchema = z.object({ error: z.object({ code: z.string() }) });

export function authErrorCode(error: unknown): string | undefined {
  return authErrorSchema.safeParse(error).data?.error.code;
}
