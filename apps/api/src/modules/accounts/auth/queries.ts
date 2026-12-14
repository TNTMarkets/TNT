import { eq } from "drizzle-orm";
import type { Db } from "#platform/db/db.ts";
import { imageUrl } from "#platform/images/images.ts";
import { avatarsNamespace } from "#modules/accounts/avatar/namespace.ts";
import { users } from "./schema.ts";

export async function getCurrentUser(db: Db, id: string | null) {
  if (!id) return null;
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      avatarId: users.avatarId,
      image: users.image,
    })
    .from(users)
    .where(eq(users.id, id));
  if (!user) return null;
  const { avatarId, image, ...rest } = user;
  return {
    ...rest,
    avatar: avatarId ? imageUrl(avatarsNamespace, avatarId) : image,
  };
}

export async function hasUsers(db: Db): Promise<boolean> {
  const [row] = await db.select({ id: users.id }).from(users).limit(1);
  return row !== undefined;
}
