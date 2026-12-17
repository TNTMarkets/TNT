import { z } from "zod";

export const meResponseSchema = z.object({
  user: z
    .object({
      id: z.uuid(),
      name: z.string(),
      avatar: z.string().nullable(),
    })
    .nullable(),
});
export type MeResponse = z.infer<typeof meResponseSchema>;

export const avatarResponseSchema = z.object({ avatar: z.string() });
export type AvatarResponse = z.infer<typeof avatarResponseSchema>;

export const sessionSchema = z.object({
  id: z.uuid(),
  browser: z.string().nullable(),
  os: z.string().nullable(),
  deviceType: z.enum(["desktop", "mobile", "tablet", "tv"]).nullable(),
  lastActiveAt: z.iso.datetime(),
  current: z.boolean(),
});
export type Session = z.infer<typeof sessionSchema>;

export const sessionsResponseSchema = z.object({
  sessions: z.array(sessionSchema),
});
// TODO: TNT-53 — use in the Settings tab
export type SessionsResponse = z.infer<typeof sessionsResponseSchema>;

export const passwordMinLength = 8;

export const AUTH_ERROR_CODES = {
  INVALID_EMAIL_OR_PASSWORD: "INVALID_EMAIL_OR_PASSWORD",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
  ACCOUNT_NOT_LINKED: "account_not_linked",
  EMAIL_NOT_VERIFIED: "email_not_verified",
  SIGN_IN_FAILED: "sign_in_failed",
} as const;
export type AuthErrorCode =
  (typeof AUTH_ERROR_CODES)[keyof typeof AUTH_ERROR_CODES];

export const signInProviderSchema = z.enum(["42", "google"]);
export type SignInProvider = z.infer<typeof signInProviderSchema>;
