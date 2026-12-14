import { HttpError } from "#platform/http/errors.ts";

export function queued<T, R>(
  run: (input: T) => Promise<R>,
  { maxWaiting }: { maxWaiting: number },
): (input: T) => Promise<R> {
  let queue: Promise<unknown> = Promise.resolve();
  let pending = 0;
  return (input) => {
    if (pending > maxWaiting) {
      return Promise.reject(new HttpError(503, "busy"));
    }
    pending += 1;
    const result = queue.then(() => run(input));
    queue = result
      .catch(() => undefined)
      .finally(() => {
        pending -= 1;
      });
    return result;
  };
}
