# Database

Postgres 18 in Docker, Drizzle ORM. Each module owns its tables. Other modules never read or write
them: they call the owner's functions. For a foreign key, the owner exports a column from its
`foreign-keys.ts`. Lint catches accidents only; handing out a table on purpose is forbidden too,
e.g. a `foreign-keys.ts` function that returns a table, or `index.ts` re-exporting a file that
exports one.

## Locally

- `pnpm --filter @tnt/api dev` starts the db, applies migrations, seeds, then starts the api.
- Only the db: `pnpm --filter @tnt/api db:up`; it listens on `localhost:${POSTGRES_PORT}` (5432),
  with the user, password and database from `.env`.
- psql inside the container: `docker compose exec db psql -U tnt -d tnt`.
- Reset the local db (deletes all local data): `docker compose down -v`.
- "password authentication failed" after changing `POSTGRES_PASSWORD` in `.env`: Postgres stored
  the password when the db was first created. Reset the db.

## Changing the schema

1. Edit or add `apps/api/src/modules/<module>/<feature>/schema.ts`; export it from the module's
   `schema.ts` (drizzle-kit reads only those).
2. `pnpm --filter @tnt/api db:generate --name=<what_changed>` writes the SQL to `apps/api/drizzle/`.
3. Read that SQL: it is what will run on every database.
4. `pnpm --filter @tnt/api db:migrate` applies it locally; Docker applies it on start.
5. Commit the schema and the migration together.

- Primary keys: ``uuid().primaryKey().default(sql`uuidv7()`)``; a test checks every table.
- Put rules the data must keep (unique, formats, ranges) in the table as constraints, not only in
  code.
- Never edit a migration that is on `main`: write a new one.
- Rows every database needs: `pnpm --filter @tnt/api db:generate --custom --name=<what>`, then
  write the `INSERT` in the generated file.

## Migrations from parallel branches

CI's `check:migrations` fails when your migration is older than the newest one on `main`
(someone merged theirs first). Then:

1. `pnpm --filter @tnt/api exec drizzle-kit drop` and pick your migration: it removes the SQL, the
   snapshot and the journal entry.
2. Update your branch from `main`.
3. Generate it again.

## Demo data

- With `SEED_DEMO_DATA=true`, after migrations `seedDemoData` fills a database with no users; a
  database with users is left as it is. Production leaves it unset.
- Only tables users write to get demo rows: the module adds them in its `seed.ts`, and
  `app/seed-demo-data.ts` calls it, passing ids from one module to the next.
- Demo users log in with the password `demo-password`. Their emails are `@demo.invalid`, so no
  Google or 42 sign-in lands in them. The seed runs only when `BETTER_AUTH_URL` is localhost.
- Data every database needs (categories) is a migration, not demo data.
- To get demo data again locally, reset the db.

## Tests

Integration tests run on a fresh Postgres of the same image; see `docs/testing.md`.
