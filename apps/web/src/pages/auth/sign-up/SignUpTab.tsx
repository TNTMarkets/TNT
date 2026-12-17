import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import {
  authErrorCode,
  redirectAfterSignIn,
  signUpWithEmail,
  useAuthClient,
} from "#modules/accounts/index.ts";
import { Button } from "#shared/ui/button/Button.tsx";
import { TextField } from "#shared/ui/text-field/TextField.tsx";
import { SignInWithProviders } from "#pages/auth/SignInWithProviders.tsx";

const route = getRouteApi("/auth");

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
  const signUp = useMutation({
    mutationFn: (values: z.infer<typeof signUpFormSchema>) =>
      signUpWithEmail({ authClient, queryClient, ...values }),
    onSuccess: () => router.navigate({ href: redirectAfterSignIn(redirect) }),
  });
  const emailInUse =
    authErrorCode(signUp.error) ===
    authClient.$ERROR_CODES.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL.code;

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
          label={t("signUp.email")}
          name="email"
          type="email"
          autoComplete="email"
          required
          {...(emailInUse && { error: t("signUp.emailInUse") })}
        />
        <TextField
          label={t("signUp.password")}
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          helper={t("signUp.passwordHint")}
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
