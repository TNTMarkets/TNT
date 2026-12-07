import { expect, test } from "vitest";
import { describeDevice } from "./describe-device.ts";

test("describeDevice leaves out what bowser can't tell", () => {
  expect(describeDevice("not a browser")).toEqual({
    browser: null,
    os: null,
    deviceType: null,
  });
  expect(
    describeDevice(
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    ),
  ).toMatchObject({ deviceType: null });
});
