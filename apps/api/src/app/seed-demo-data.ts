import type { Db } from "#platform/db/db.ts";
import { hasUsers, seedAccounts } from "#modules/accounts/index.ts";
import { seedListings } from "#modules/listings/index.ts";

export async function seedDemoData(db: Db): Promise<boolean> {
  return db.transaction(async (tx) => {
    if (await hasUsers(tx)) return false;
    const users = await seedAccounts(tx);
    await seedListings(
      tx,
      users.map((user) => user.id),
    );
    return true;
  });
}
