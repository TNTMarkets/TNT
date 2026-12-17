import { sql } from "drizzle-orm";
import { expect } from "vitest";
import { demoPassword } from "#modules/accounts/index.ts";
import { setupAccounts } from "#test/accounts.ts";
import { dbTest } from "#test/db.ts";
import { signInWithEmail } from "#test/sign-in.ts";
import { seedDemoData } from "./seed-demo-data.ts";

async function userEmails(db: Parameters<typeof seedDemoData>[0]) {
  const rows = await db.execute<{ email: string }>(
    sql`select email from users`,
  );
  return rows.map((row) => row.email);
}

dbTest(
  "on an empty database, adds demo users who sign in with the demo password, and listings",
  async ({ db }) => {
    expect(await seedDemoData(db)).toBe(true);

    const emails = await userEmails(db);
    expect(emails).not.toEqual([]);
    const { app } = await setupAccounts(db);
    for (const email of emails) {
      expect(email).toMatch(/@demo\.invalid$/);
      const { status } = await signInWithEmail(app, {
        email,
        password: demoPassword,
      });
      expect(status, email).toBe(200);
    }
    expect(await db.execute(sql`select 1 from listings`)).not.toHaveLength(0);
  },
);

dbTest("on a database with a user, changes nothing", async ({ db }) => {
  await db.execute(
    sql`insert into users (name, email) values ('Real', 'real@example.com')`,
  );

  expect(await seedDemoData(db)).toBe(false);
  expect(await userEmails(db)).toEqual(["real@example.com"]);
});
