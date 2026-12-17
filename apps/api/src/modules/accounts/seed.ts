import { hashPassword } from "better-auth/crypto";
import type { Db } from "#platform/db/db.ts";
import { accounts, users } from "./auth/schema.ts";

export const demoPassword = "demo-password";

const CREDENTIAL_PROVIDER = "credential";

const demoUsers = [
  { name: "Olena Kovalenko", email: "olena@demo.invalid" },
  { name: "Kenji Sato", email: "kenji@demo.invalid" },
  { name: "Maya Brooks", email: "maya@demo.invalid" },
  { name: "Taras Melnyk", email: "taras@demo.invalid" },
  { name: "Yuki Tanaka", email: "yuki@demo.invalid" },
];

export async function seedAccounts(db: Db): Promise<{ id: string }[]> {
  const seeded = await db
    .insert(users)
    .values(demoUsers)
    .returning({ id: users.id });
  const password = await hashPassword(demoPassword);
  await db.insert(accounts).values(
    seeded.map(({ id }) => ({
      userId: id,
      accountId: id,
      providerId: CREDENTIAL_PROVIDER,
      password,
    })),
  );
  return seeded;
}
