import { createApp } from "#app/create-app.ts";
import {
  authConfigFromEnv,
  avatarsNamespace,
  createAccountsModule,
  createAuth,
} from "#modules/accounts/index.ts";
import { createListingsModule } from "#modules/listings/index.ts";
import { dbConfigFromEnv } from "#platform/db/config.ts";
import { createDb } from "#platform/db/db.ts";
import { serve } from "#platform/http/serve.ts";
import { imageRoutes } from "#platform/images/routes.ts";
import { storageConfigFromEnv } from "#platform/storage/config.ts";
import { createStorage } from "#platform/storage/storage.ts";

const db = createDb(dbConfigFromEnv(process.env));
const auth = createAuth({ db, config: authConfigFromEnv(process.env) });
const storage = createStorage(storageConfigFromEnv(process.env));
await storage.ensureBucket();
const accounts = createAccountsModule({ db, auth, storage });
const app = createApp({
  db,
  auth: accounts.authHandler,
  modules: [
    createListingsModule({ db }),
    accounts,
    { router: imageRoutes({ storage, namespaces: [avatarsNamespace] }) },
  ],
});
const { port, shutdown } = await serve(app, {
  port: Number(process.env["PORT"] ?? 3000),
  onClose: () => db.$client.end(),
});
console.log(`api listening on :${String(port)}`);

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    console.log(`${signal}: finishing requests, then exiting`);
    void shutdown();
  });
}
