import { eq } from "drizzle-orm";
import { users } from "#modules/accounts/schema.ts";
import type { Db } from "#platform/db/db.ts";
import { deleteImage, imageUrl, saveImage } from "#platform/images/images.ts";
import type { Storage } from "#platform/storage/storage.ts";
import { avatarsNamespace } from "./namespace.ts";

export async function updateUserAvatar(
  {
    db,
    storage,
    logError,
  }: { db: Db; storage: Storage; logError: (error: unknown) => void },
  userId: string,
  bytes: Uint8Array,
): Promise<string> {
  const id = await saveImage(storage, avatarsNamespace, bytes);
  const oldId = await updateAvatarColumns(db, userId, { avatarId: id });
  if (oldId) {
    await deleteImage(storage, avatarsNamespace, oldId).catch(logError);
  }
  return imageUrl(avatarsNamespace, id);
}

export async function deleteUserAvatar(
  {
    db,
    storage,
    logError,
  }: { db: Db; storage: Storage; logError: (error: unknown) => void },
  userId: string,
): Promise<void> {
  const oldId = await updateAvatarColumns(db, userId, {
    avatarId: null,
    image: null,
  });
  if (oldId) {
    await deleteImage(storage, avatarsNamespace, oldId).catch(logError);
  }
}

async function updateAvatarColumns(
  db: Db,
  userId: string,
  values: { avatarId: string | null; image?: null },
): Promise<string | null> {
  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({ avatarId: users.avatarId })
      .from(users)
      .where(eq(users.id, userId))
      .for("update");
    await tx.update(users).set(values).where(eq(users.id, userId));
    return user?.avatarId ?? null;
  });
}
