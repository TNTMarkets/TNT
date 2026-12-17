import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  signInProviderSchema,
  type SignInProvider,
} from "@tnt/api-schemas/accounts";
import {
  redirectAfterSignIn,
  signInWithEmail,
  signUpWithEmail,
  useAuthClient,
} from "#modules/accounts/index.ts";
import { Button } from "#shared/ui/button/Button.tsx";
import { TextField } from "#shared/ui/text-field/TextField.tsx";

const route = getRouteApi("/sign-in");

const buttonLabels = {
  "42": "with42",
  google: "withGoogle",
} as const satisfies Record<SignInProvider, string>;

const betterAuthErrorSchema = z.object({
  error: z.object({ code: z.string() }),
});

function errorCode(error: unknown) {
  return betterAuthErrorSchema.safeParse(error).data?.error.code;
}

function text(data: FormData, field: string) {
  const value = data.get(field);
  return typeof value === "string" ? value : "";
}

export function SignInPage() {
  const { t } = useTranslation("signIn");
  const { redirect, error } = route.useSearch();
  const authClient = useAuthClient();
  const router = useRouter();
  const navigate = route.useNavigate();
  // Not useMutation: it frees the button while leaving for the provider
  const [pending, setPending] = useState(false);

  function signInWith(provider: SignInProvider) {
    if (pending) return;
    setPending(true);
    const callbackURL = redirectAfterSignIn(redirect);
    authClient.signIn
      .social({
        provider,
        callbackURL,
        errorCallbackURL: router.buildLocation({
          to: "/sign-in",
          search: { redirect: callbackURL },
        }).href,
      })
      .catch(() => {
        setPending(false);
        void navigate({ search: { redirect, error: "sign_in_failed" } });
      });
  }

  function navigateAfterSignIn() {
    return router.navigate({ href: redirectAfterSignIn(redirect) });
  }

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) setPending(false);
    }
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return (
    <main className="flex max-w-md flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {error && (
        <p role="alert">
          {t(error === "account_not_linked" ? "usesPassword" : "failed")}
        </p>
      )}
      {signInProviderSchema.options.map((provider) => (
        <Button
          key={provider}
          variant="secondary"
          onClick={() => {
            signInWith(provider);
          }}
          aria-disabled={pending}
          className="self-start">
          {t(buttonLabels[provider])}
        </Button>
      ))}
      <SignInForm onDone={navigateAfterSignIn} />
      <SignUpForm onDone={navigateAfterSignIn} />
    </main>
  );
}

function SignInForm({ onDone }: { onDone: () => Promise<void> }) {
  const { t } = useTranslation("signIn");
  const authClient = useAuthClient();
  const queryClient = useQueryClient();
  const signIn = useMutation({
    mutationFn: (values: { email: string; password: string }) =>
      signInWithEmail({ authClient, queryClient, ...values }),
    onSuccess: onDone,
  });
  const wrongPassword = errorCode(signIn.error) === "INVALID_EMAIL_OR_PASSWORD";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (signIn.isPending) return;
        const data = new FormData(event.currentTarget);
        signIn.mutate({
          email: text(data, "email"),
          password: text(data, "password"),
        });
      }}
      className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{t("signInWithEmail")}</h2>
      {signIn.isError && (
        <p role="alert">{t(wrongPassword ? "wrongPassword" : "failed")}</p>
      )}
      <TextField
        label={t("email")}
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <TextField
        label={t("password")}
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <Button
        type="submit"
        aria-disabled={signIn.isPending}
        className="self-start">
        {t("signIn")}
      </Button>
    </form>
  );
}

function SignUpForm({ onDone }: { onDone: () => Promise<void> }) {
  const { t } = useTranslation("signIn");
  const authClient = useAuthClient();
  const queryClient = useQueryClient();
  const signUp = useMutation({
    mutationFn: (values: { name: string; email: string; password: string }) =>
      signUpWithEmail({ authClient, queryClient, ...values }),
    onSuccess: onDone,
  });
  const emailInUse =
    errorCode(signUp.error) === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (signUp.isPending) return;
        const data = new FormData(event.currentTarget);
        signUp.mutate({
          name: text(data, "name"),
          email: text(data, "email"),
          password: text(data, "password"),
        });
      }}
      className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{t("signUpTitle")}</h2>
      {signUp.isError && !emailInUse && <p role="alert">{t("failed")}</p>}
      <TextField label={t("name")} name="name" autoComplete="name" required />
      <TextField
        label={t("email")}
        name="email"
        type="email"
        autoComplete="email"
        required
        {...(emailInUse && { error: t("emailInUse") })}
      />
      <TextField
        label={t("password")}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
        helper={t("passwordHint")}
      />
      <Button
        type="submit"
        aria-disabled={signUp.isPending}
        className="self-start">
        {t("signUp")}
      </Button>
    </form>
  );
}
