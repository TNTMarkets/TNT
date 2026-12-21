import { getRouteApi, Link, Outlet } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

const route = getRouteApi("/auth");

export function AuthPage() {
  const { t } = useTranslation("auth");
  const { redirect } = route.useSearch();

  return (
    <main className="flex max-w-md flex-col gap-4 p-8">
      <nav className="flex gap-4">
        <Link to="/auth/sign-in" search={{ redirect }} className="underline">
          {t("tabs.signIn")}
        </Link>
        <Link to="/auth/sign-up" search={{ redirect }} className="underline">
          {t("tabs.signUp")}
        </Link>
      </nav>
      <Outlet />
    </main>
  );
}
