import { seedDemoData } from "#app/seed-demo-data.ts";
import { dbConfigFromEnv } from "#platform/db/config.ts";
import { createDb } from "#platform/db/db.ts";

if (process.env["SEED_DEMO_DATA"] === "true") {
  const db = createDb(dbConfigFromEnv(process.env));
  const seeded = await seedDemoData(db);
  await db.$client.end();
  console.log(
    seeded ? "Added demo data" : "Skipped demo data: the database has users",
  );
} else {
  console.log("Skipped demo data: SEED_DEMO_DATA is not true");
}
