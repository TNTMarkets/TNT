import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  AUTH_ERROR_CODES,
  type AuthErrorCode,
} from "@tnt/api-schemas/accounts";
import {
  authErrorCode,
  redirectAfterSignIn,
  signInWithEmail,
  useAuthClient,
} from "#modules/accounts/index.ts";
import { Button } from "#shared/ui/button/Button.tsx";
import { TextField } from "#shared/ui/text-field/TextField.tsx";
import { SignInWithProviders } from "#pages/auth/SignInWithProviders.tsx";

const route = getRouteApi("/auth/sign-in");

const signInFormSchema = z.object({ email: z.string(), password: z.string() });

const errorTexts = {
  [AUTH_ERROR_CODES.ACCOUNT_NOT_LINKED]: "signIn.usesPassword",
  [AUTH_ERROR_CODES.INVALID_EMAIL_OR_PASSWORD]: "signIn.wrongPassword",
} as const satisfies Partial<Record<AuthErrorCode, string>>;

function errorTextKey(code: string | undefined) {
  return code && code in errorTexts
    ? errorTexts[code as keyof typeof errorTexts]
    : "signIn.failed";
}

export function SignInTab() {
  const { t } = useTranslation("auth");
  const { redirect, error } = route.useSearch();
  const authClient = useAuthClient();
  const queryClient = useQueryClient();
  const router = useRouter();
  const signIn = useMutation({
    mutationFn: (values: z.infer<typeof signInFormSchema>) =>
      signInWithEmail({ authClient, queryClient, ...values }),
    onSuccess: () => router.navigate({ href: redirectAfterSignIn(redirect) }),
  });

  return (
    <>
      <h1 className="text-2xl font-semibold">{t("signIn.title")}</h1>
      {error && signIn.isIdle && (
        <p role="alert" className="text-status-danger">
          {t(errorTextKey(error))}
        </p>
      )}
      <SignInWithProviders redirect={redirect} />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (signIn.isPending) return;
          signIn.mutate(
            signInFormSchema.parse(
              Object.fromEntries(new FormData(event.currentTarget)),
            ),
          );
        }}
        className="flex flex-col gap-4">
        {signIn.isError && (
          <p role="alert" className="text-status-danger">
            {t(errorTextKey(authErrorCode(signIn.error)))}
          </p>
        )}
        <TextField
          label={t("fields.email")}
          name="email"
          type="email"
          autoComplete="email"
          required
        />
        <TextField
          label={t("fields.password")}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <Button
          type="submit"
          aria-disabled={signIn.isPending}
          className="self-start">
          {t("signIn.submit")}
        </Button>
      </form>
    </>
  );
}
