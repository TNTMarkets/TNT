import type { ImageNamespace } from "#platform/images/namespace.ts";

export const avatarsNamespace: ImageNamespace = {
  name: "avatars",
  maxBytes: 10 * 1024 * 1024,
  sizes: ["orig"],
};
