import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { AUTH_ERROR_CODES, passwordMinLength } from "@tnt/api-schemas/accounts";
import {
  authErrorCode,
  redirectAfterSignIn,
  signUpWithEmail,
  useAuthClient,
} from "#modules/accounts/index.ts";
import { Button } from "#shared/ui/button/Button.tsx";
import { TextField } from "#shared/ui/text-field/TextField.tsx";
import { SignInWithProviders } from "#pages/auth/SignInWithProviders.tsx";

const route = getRouteApi("/auth/sign-up");

const signUpFormSchema = z.object({
  name: z.string(),
  email: z.string(),
  password: z.string(),
});

export function SignUpTab() {
  const { t } = useTranslation("auth");
  const { redirect } = route.useSearch();
  const authClient = useAuthClient();
  const queryClient = useQueryClient();
  const router = useRouter();
  const emailField = useRef<HTMLInputElement>(null);
  const signUp = useMutation({
    mutationFn: (values: z.infer<typeof signUpFormSchema>) =>
      signUpWithEmail({ authClient, queryClient, ...values }),
    onSuccess: () => router.navigate({ href: redirectAfterSignIn(redirect) }),
    onError: (error) => {
      if (
        authErrorCode(error) ===
        AUTH_ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL
      )
        emailField.current?.focus();
    },
  });
  const emailInUse =
    authErrorCode(signUp.error) ===
    AUTH_ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL;

  return (
    <>
      <h1 className="text-2xl font-semibold">{t("signUp.title")}</h1>
      <SignInWithProviders redirect={redirect} />
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (signUp.isPending) return;
          signUp.mutate(
            signUpFormSchema.parse(
              Object.fromEntries(new FormData(event.currentTarget)),
            ),
          );
        }}
        className="flex flex-col gap-4">
        {signUp.isError && !emailInUse && (
          <p role="alert" className="text-status-danger">
            {t("signUp.failed")}
          </p>
        )}
        <TextField
          label={t("signUp.name")}
          name="name"
          autoComplete="name"
          required
        />
        <TextField
          ref={emailField}
          label={t("fields.email")}
          name="email"
          type="email"
          autoComplete="email"
          required
          {...(emailInUse && { error: t("signUp.emailInUse") })}
        />
        <TextField
          label={t("fields.password")}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={passwordMinLength}
          required
          helper={t("signUp.passwordHint", { min: passwordMinLength })}
        />
        <Button
          type="submit"
          aria-disabled={signUp.isPending}
          className="self-start">
          {t("signUp.submit")}
        </Button>
      </form>
    </>
  );
}
