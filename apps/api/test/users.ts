import { eq } from "drizzle-orm";
import type { Db } from "#platform/db/db.ts";
import { users } from "#modules/accounts/schema.ts";

// Other modules' tests need a user row, but must not write the accounts tables themselves
export async function insertTestUser(db: Db): Promise<{ id: string }> {
  const [user] = await db
    .insert(users)
    .values({ name: "Ada", email: `ada.${crypto.randomUUID()}@example.com` })
    .returning({ id: users.id });
  if (!user) throw new Error("user not inserted");
  return user;
}

export async function deleteTestUser(db: Db, id: string): Promise<void> {
  await db.delete(users).where(eq(users.id, id));
}
