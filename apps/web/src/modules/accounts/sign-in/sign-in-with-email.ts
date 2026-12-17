import type { QueryClient } from "@tanstack/react-query";
import { currentUserQuery } from "#modules/accounts/current-user/queries.ts";

type SignInClient = {
  signIn: {
    email: (body: { email: string; password: string }) => Promise<unknown>;
  };
};

export async function signInWithEmail({
  authClient,
  queryClient,
  email,
  password,
}: {
  authClient: SignInClient;
  queryClient: QueryClient;
  email: string;
  password: string;
}): Promise<void> {
  await authClient.signIn.email({ email, password });
  queryClient.removeQueries({ queryKey: currentUserQuery.queryKey });
}
