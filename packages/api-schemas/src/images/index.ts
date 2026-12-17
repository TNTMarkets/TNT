import { z } from "zod";

export const imageParamsSchema = z.object({
  namespace: z.string(),
  id: z.uuid(),
  size: z.string(),
});
