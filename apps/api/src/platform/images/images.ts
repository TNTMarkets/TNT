import type { Storage } from "#platform/storage/storage.ts";
import type { ImageNamespace } from "./namespace.ts";
import { processImage } from "./process-image.ts";

export async function saveImage(
  storage: Storage,
  namespace: ImageNamespace,
  bytes: Uint8Array,
): Promise<string> {
  const id = crypto.randomUUID();
  await storage.put(
    imageKey(namespace.name, id, "orig"),
    await processImage(bytes),
  );
  return id;
}

export async function deleteImage(
  storage: Storage,
  namespace: ImageNamespace,
  id: string,
): Promise<void> {
  await Promise.all(
    namespace.sizes.map((size) =>
      storage.delete(imageKey(namespace.name, id, size)),
    ),
  );
}

export function getImage(
  storage: Storage,
  namespaces: readonly ImageNamespace[],
  { namespace, id, size }: { namespace: string; id: string; size: string },
): Promise<Uint8Array | null> {
  const found = namespaces.find(({ name }) => name === namespace);
  if (!found?.sizes.includes(size)) return Promise.resolve(null);
  return storage.get(imageKey(namespace, id, size));
}

export function imageUrl(namespace: ImageNamespace, id: string): string {
  return `/api/images/${namespace.name}/${id}/orig`;
}

function imageKey(namespace: string, id: string, size: string): string {
  return `${namespace}/${id}/${size}`;
}
