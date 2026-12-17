import { expect, test } from "vitest";
import { queued } from "./queued.ts";

test("rejects with 503 busy when too many wait, then takes work again", async () => {
  let release = () => {};
  const blocked = new Promise<void>((resolve) => {
    release = resolve;
  });
  const run = queued(
    async (input: number) => {
      if (input === 0) await blocked;
      return input;
    },
    { maxWaiting: 2 },
  );

  const running = run(0);
  const waiting = [run(1), run(2)];
  const overflow = run(3);
  release();

  await expect(overflow).rejects.toMatchObject({ status: 503, code: "busy" });
  await expect(Promise.all([running, ...waiting])).resolves.toEqual([0, 1, 2]);
  await expect(run(4)).resolves.toBe(4);
});
