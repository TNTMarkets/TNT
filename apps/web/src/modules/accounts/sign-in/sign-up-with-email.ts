import type { QueryClient } from "@tanstack/react-query";
import { currentUserQuery } from "#modules/accounts/current-user/queries.ts";

type SignUpClient = {
  signUp: {
    email: (body: {
      name: string;
      email: string;
      password: string;
    }) => Promise<unknown>;
  };
};

export async function signUpWithEmail({
  authClient,
  queryClient,
  name,
  email,
  password,
}: {
  authClient: SignUpClient;
  queryClient: QueryClient;
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  await authClient.signUp.email({ name, email, password });
  queryClient.removeQueries({ queryKey: currentUserQuery.queryKey });
}
