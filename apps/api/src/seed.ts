import { seedDemoData } from "#app/seed-demo-data.ts";
import { dbConfigFromEnv } from "#platform/db/config.ts";
import { createDb } from "#platform/db/db.ts";

if (process.env["SEED_DEMO_DATA"] === "true") {
  const db = createDb(dbConfigFromEnv(process.env));
  const seeded = await seedDemoData(db);
  await db.$client.end();
  console.log(
    seeded ? "added demo data" : "database has users: demo data skipped",
  );
} else {
  console.log("SEED_DEMO_DATA is not true: demo data skipped");
}
