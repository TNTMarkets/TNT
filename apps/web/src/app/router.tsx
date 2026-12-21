import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  redirect,
  type RouterHistory,
} from "@tanstack/react-router";
import { z } from "zod";
import {
  requireNoUser,
  requireUser,
  type WebAuthClient,
} from "#modules/accounts/index.ts";
import { AccountPage } from "#pages/account/AccountPage.tsx";
import { AuthPage } from "#pages/auth/AuthPage.tsx";
import { SignInTab } from "#pages/auth/sign-in/SignInTab.tsx";
import { SignUpTab } from "#pages/auth/sign-up/SignUpTab.tsx";
import { SettingsTab } from "#pages/account/settings/SettingsTab.tsx";
import { HomePage } from "#pages/home/HomePage.tsx";
import { NotFoundPage } from "#pages/not-found/NotFoundPage.tsx";

interface RouterContext {
  queryClient: QueryClient;
  authClient: WebAuthClient;
}

// TODO: TNT-45 — app error page
const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Outlet,
  notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth",
  validateSearch: z.object({ redirect: z.string().optional() }),
  beforeLoad: requireNoUser,
  component: AuthPage,
});

const authIndexRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "/",
  beforeLoad: ({ search }) =>
    redirect({ to: "/auth/sign-in", search, throw: true }),
});

const signInRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "sign-in",
  validateSearch: z.object({ error: z.string().optional() }),
  component: SignInTab,
});

const signUpRoute = createRoute({
  getParentRoute: () => authRoute,
  path: "sign-up",
  component: SignUpTab,
});

const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/account",
  beforeLoad: requireUser,
  component: AccountPage,
});

const accountIndexRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/",
  beforeLoad: () => redirect({ to: "/account/settings", throw: true }),
});

const accountSettingsRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "settings",
  component: SettingsTab,
});

export function createAppRouter(
  context: RouterContext,
  history?: RouterHistory,
) {
  return createRouter({
    ...(history && { history }),
    routeTree: rootRoute.addChildren([
      homeRoute,
      authRoute.addChildren([authIndexRoute, signInRoute, signUpRoute]),
      accountRoute.addChildren([accountIndexRoute, accountSettingsRoute]),
    ]),
    context,
  });
}

export type AppRouter = ReturnType<typeof createAppRouter>;

declare module "@tanstack/react-router" {
  interface Register {
    router: AppRouter;
  }
}
