import { seedDemoData } from "#app/seed-demo-data.ts";
import { dbConfigFromEnv } from "#platform/db/config.ts";
import { createDb } from "#platform/db/db.ts";
import { runMigrations } from "#platform/db/migrate.ts";

// Every run repeats "schema already exists, skipping" notices
const db = createDb(dbConfigFromEnv(process.env), { onnotice: false });
const applied = await runMigrations(db);
const seeded = await seedDemoData(db);
await db.$client.end();
console.log(
  applied.length ? `applied: ${applied.join(", ")}` : "no new migrations",
);
console.log(
  seeded ? "added demo data" : "database has users: demo data skipped",
);
