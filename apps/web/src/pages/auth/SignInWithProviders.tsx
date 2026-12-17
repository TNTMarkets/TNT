import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AUTH_ERROR_CODES,
  signInProviderSchema,
  type SignInProvider,
} from "@tnt/api-schemas/accounts";
import { redirectAfterSignIn, useAuthClient } from "#modules/accounts/index.ts";
import { Button } from "#shared/ui/button/Button.tsx";

const buttonLabels = {
  "42": "with42",
  google: "withGoogle",
} as const satisfies Record<SignInProvider, string>;

export function SignInWithProviders({
  redirect,
}: {
  redirect: string | undefined;
}) {
  const { t } = useTranslation("auth");
  const authClient = useAuthClient();
  const router = useRouter();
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
          to: "/auth/sign-in",
          search: { redirect: callbackURL },
        }).href,
      })
      .catch(() => {
        setPending(false);
        void router.navigate({
          to: "/auth/sign-in",
          search: { redirect, error: AUTH_ERROR_CODES.SIGN_IN_FAILED },
        });
      });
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

  return signInProviderSchema.options.map((provider) => (
    <Button
      key={provider}
      variant="secondary"
      onClick={() => {
        signInWith(provider);
      }}
      aria-disabled={pending}
      className="self-start">
      {t(`providers.${buttonLabels[provider]}`)}
    </Button>
  ));
}
