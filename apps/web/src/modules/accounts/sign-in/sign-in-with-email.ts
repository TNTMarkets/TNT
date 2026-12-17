import type { QueryClient } from "@tanstack/react-query";

type EmailAuthClient = {
  signIn: {
    email: (body: { email: string; password: string }) => Promise<unknown>;
  };
  signUp: {
    email: (body: {
      name: string;
      email: string;
      password: string;
    }) => Promise<unknown>;
  };
};

type Deps = { authClient: EmailAuthClient; queryClient: QueryClient };

export async function logInWithEmail(
  _: Deps & { email: string; password: string },
): Promise<void> {}

export async function signUpWithEmail(
  _: Deps & { name: string; email: string; password: string },
): Promise<void> {}
