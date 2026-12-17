import { Router } from "express";
import { imageParamsSchema } from "@tnt/api-schemas/images";
import { HttpError } from "#platform/http/errors.ts";
import type { Storage } from "#platform/storage/storage.ts";
import { getImage } from "./images.ts";
import type { ImageNamespace } from "./namespace.ts";

export function imageRoutes({
  storage,
  namespaces,
}: {
  storage: Storage;
  namespaces: readonly ImageNamespace[];
}): Router {
  const router = Router();

  router.get("/images/:namespace/:id/:size", async (req, res) => {
    const params = imageParamsSchema.safeParse(req.params);
    if (!params.success) throw new HttpError(404, "not_found");
    const image = await getImage(storage, namespaces, params.data);
    if (!image) throw new HttpError(404, "not_found");
    res
      .set({
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      })
      .send(Buffer.from(image));
  });

  return router;
}
