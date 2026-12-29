import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { RequestError, withRetry } from "@/lib/request";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const failing = (status: number, times: number) => {
  const run = vi.fn(async () => {
    if (run.mock.calls.length <= times) throw new RequestError(status, "");
    return "ok";
  });
  return run;
};

test.each([0, 500, 503])("tries again after a temporary error (%i)", async (status) => {
  const run = failing(status, 2);
  const result = withRetry(run);
  await vi.runAllTimersAsync();
  expect(await result).toBe("ok");
  expect(run).toHaveBeenCalledTimes(3);
});

test("gives up after three attempts", async () => {
  const run = failing(500, 9);
  const result = expect(withRetry(run)).rejects.toMatchObject({ status: 500 });
  await vi.runAllTimersAsync();
  await result;
  expect(run).toHaveBeenCalledTimes(3);
});

test("does not repeat a request the server refused", async () => {
  const run = failing(403, 9);
  await expect(withRetry(run)).rejects.toMatchObject({ status: 403 });
  expect(run).toHaveBeenCalledTimes(1);
});
