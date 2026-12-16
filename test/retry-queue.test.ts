import test from "node:test";
import assert from "node:assert/strict";
import { drainRetryQueue } from "../src/utils/retry-queue.ts";

test("drainRetryQueue returns completed job values without timing out", async () => {
  const jitterMs = process.env.NIGHTGATE_SOAK_RUN === "2" ? 15 : 0;
  const out = await drainRetryQueue([
    {
      id: "job-1",
      run: async () => {
        if (jitterMs > 0) {
          await new Promise((r) => setTimeout(r, jitterMs));
        }
        return "DONE:job-1";
      }
    }
  ], 5);
  assert.deepEqual(out, ["DONE:job-1"]);
});
