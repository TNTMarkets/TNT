# TNT — rules for agents

On conflict with a rule here: name the rule, propose a compliant version; write the violating one
only if asked again. If a rule's purpose doesn't apply, don't build a workaround to satisfy it:
say why and propose changing the rule.

## Working

- This file beats existing code.
- Ask before: a new dependency, a DB schema change, edits outside the issue's scope.
- Decisions the user owns (product behavior, data shape, dependencies): up to 3 options in plain
  words with their later cost, plus one recommendation. Code details are yours.
- New rules go here, never in `CLAUDE.md`.
- Link here only the `docs/` files an agent needs, each with when to read it; never `@`-import them.

## Tasks, branches, PRs

- Before the first code edit, have a Linear issue `TNT-<n>` (the `start-issue` skill); never invent
  a number.
- Branch `<nick>.TNT-<n>.<kebab-description>`, nick from `git config tnt.nick`.
- Squash merge: the PR title `TNT-<n>: <what changed>` becomes the commit on `main`.
- PR size limit: ~400 changed lines of code; bigger means sub-issues.
- Open PRs with the `create-pr` skill; it runs the review.

## Code

- Tests first, for product code in `apps/` and `packages/`: agree on behavior with the user as one
  list, each behavior with its expected result and test level; a behavior found later goes on the
  list first; write the tests plus only the stubs they need to load (files, exports, routes); stubs
  return a wrong value, never throw; see each test fail on its assertion, never on loading; then
  code. Don't rewrite a test to change how it fails or to make it pass; if a test is wrong, say so
  first and wait. Infra that can't be tested: verify by hand, and name the issue that adds the test.
- File names: a React component and its story are named after the component (`HomePage.tsx`,
  `HomePage.stories.tsx`); every other file and folder is kebab-case (`parse-request.ts`).
- Constants: `UPPER_CASE` for values fixed outside our code (error codes, external URLs,
  User-Agent strings); camelCase for the rest.
- DI by hand, no container: modules get their dependencies (db, clients, config) as arguments or
  props; they never export a live instance or read env. Only the code that starts a process wires
  them up.
- React Compiler is on in web: no manual `useMemo` or `useCallback`.
- api route handler: `parseRequest(schema, req.body | req.params | req.query)`, call one module
  function, passing it `db`, answer through the response schema; request and response schemas live
  in `@tnt/api-schemas` and describe JSON (dates are `z.iso.datetime()` strings, no `transform`).
  Logic and transactions live in that function, not in the handler; it fails with
  `HttpError(status, code)`. Query params arrive as strings: `z.coerce.number()`, `z.stringbool()`.
- Web routes are code in `apps/web/src/app/router.tsx`, not file-based.
- Web pages follow the route tree. A top-level route is a folder in `pages/`. Its child routes
  (tabs) are subfolders.
- A route reads its own search params with `getRouteApi`.
- Components get shared clients from hooks: `useAuthClient()`, `useQueryClient()`. Route guards
  (`beforeLoad`) take them from their `context` argument.
- UI text goes through `useTranslation`; lint rejects text in JSX. The brand name isn't translated:
  keep it in a constant. Strings live in `locales/{en,uk,ja}.json` next to the page or feature;
  each page and module exports them from its `locales.ts`; `app/i18n.ts` registers it.
- Comments only for what code can't say: a product decision or a deliberate workaround, with the
  reason. Short, no trailing period.
- Deferred work: `// TODO: TNT-<n> — <what>`, only with an existing issue; no number, no TODO.
- New user-written table → demo rows in module's `seed.ts`.

## Secrets

- Never print secret values (`.env`, keys, certs, tokens), even if asked again; look at names only.
  `docker compose config` prints them too: use `--quiet` or `--no-interpolate`.

## Tests

- Read `docs/testing.md` before writing integration, e2e or screenshot tests.
- One behavior, one test (several asserts are fine), at the cheapest level; skip a test whose
  failure another test or a screenshot already catches.
- `pnpm test:integration` with Docker stopped prints "No test files found" (vitest#11682), not a
  Docker error: start Docker, don't debug the globs.
- e2e specs import `test` and `expect` from `apps/web/e2e/test.ts`, never `@playwright/test`,
  which skips our console check.
- e2e takes expected text from the locale files, never a string literal.
- axe checks every story and the last app page of every e2e test against WCAG 2.2 A/AA; a
  violation fails CI. Fix the markup. Only if the fix needs its own issue: mark the story
  `parameters: { a11y: { test: "todo" } }` with `// TODO: TNT-<n> — <what>`. Never disable rules.
- Every component with its own markup gets a story. `tags: ["skip-screenshot"]` only for output
  that stays unstable after fixing dates and seeds, e.g. JS-driven animation.
- An interactive component also gets hover and keyboard-focus stories, set by a play function
  (`userEvent.hover`, `userEvent.tab`): axe and screenshots don't see these states otherwise.
  For hover and focus, use `userEvent` from `vitest/browser`, not `storybook/test`.
- A page or tab story opens the real router at a URL: `parameters: { route: "/path" }`.
- Test data lives in `apps/web/src/shared/testing/fixtures/`. Reuse it, don't copy it.
- Stories skip tests-first. New story: check the baseline shows the component correctly. Update
  baselines only for a visual change you meant to make: check the diff is what you meant, and say
  so in the PR.

## Commands

Repo root, pnpm only: never `npm` or `npx` (use `pnpm dlx`); npm only installs pnpm itself.
Commands inside Docker images aren't in the workspace; this rule doesn't apply there.

- Check your work: `pnpm typecheck`, `pnpm lint`, `pnpm format:check` (`pnpm format` fixes),
  `pnpm test`, plus the test kinds your change touches (`docs/testing.md`).
- Run: `pnpm --filter @tnt/api dev` (:3000), `pnpm --filter @tnt/web dev` (:5173).
- Add a dependency (after the user agrees): `pnpm add <pkg> --filter @tnt/<package>`, or `-D -w`
  for a root tool; `pnpm add` writes its version to the `catalog` in `pnpm-workspace.yaml`.
- DB schema change (after the user agrees): follow `docs/database.md`.

## Where things live

- `apps/web`: React + Vite + Tailwind v4.
- `apps/api`: Express; Node runs the `.ts` files as they are, there is no compile step to JS.
- `packages/api-schemas`: zod schemas shared by web and api.
- One eslint, prettier and base tsconfig at the root; packages only extend them.
- The product word in code and tables is "listing", not "item"; Figma's Item screens are listings.
- New module or feature: follow the reference `listings/categories` in api and web.
- A new module (rather than a feature in an existing one) is the user's call. Once agreed, add it
  to `createApp`'s `modules` in `apps/api/src/main.ts`, or its routes answer 404.
- Module A imports module B: ask the user first. Add B to A's list in `eslint/boundaries.js`.
  A needs a foreign key to B's table: use `foreignKeyDeps`; B exports the column from its
  `foreign-keys.ts`. A needs B's code: use `moduleDeps` and B's `index.ts`. A never reads or writes
  B's tables; it calls B's functions.
- Realtime (Socket.io, not installed yet) goes in `apps/api/src/platform/realtime`, not in a
  module: chat and notifications send events through it, so they don't import each other.
- `apps/api/src/modules/accounts/sessions` queries the `sessions` table with Drizzle, not `auth.api`
  (it returns session tokens). Keep Better Auth's `cookieCache` and `secondaryStorage` off
  (`accounts/auth/auth.ts`): with either on, log out everywhere stops working.
