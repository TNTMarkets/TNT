import type { Db } from "#platform/db/db.ts";
import { hasUsers, seedAccounts } from "#modules/accounts/index.ts";

export async function seedDemoData(db: Db): Promise<boolean> {
  return db.transaction(async (tx) => {
    if (await hasUsers(tx)) return false;
    await seedAccounts(tx);
    return true;
  });
}
