import type { Db } from "#platform/db/db.ts";
import { users } from "./auth/schema.ts";

export const demoPassword = "demo-password";

const demoUsers = [
  { name: "Olena Kovalenko", email: "olena@demo.invalid" },
  { name: "Kenji Sato", email: "kenji@demo.invalid" },
  { name: "Maya Brooks", email: "maya@demo.invalid" },
  { name: "Taras Melnyk", email: "taras@demo.invalid" },
  { name: "Yuki Tanaka", email: "yuki@demo.invalid" },
];

export async function seedAccounts(db: Db): Promise<{ id: string }[]> {
  return db.insert(users).values(demoUsers).returning({ id: users.id });
}
