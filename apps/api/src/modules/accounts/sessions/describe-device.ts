import Bowser from "bowser";
import type { Session } from "@tnt/api-schemas/accounts";

const DEVICE_TYPES = ["desktop", "mobile", "tablet", "tv"] as const;

export function describeDevice(
  userAgent: string | null,
): Pick<Session, "browser" | "os" | "deviceType"> {
  if (!userAgent) return { browser: null, os: null, deviceType: null };
  const { browser, os, platform } = Bowser.parse(userAgent);
  return {
    browser: browser.name || null,
    os: os.name || null,
    deviceType: DEVICE_TYPES.find((type) => type === platform.type) ?? null,
  };
}
