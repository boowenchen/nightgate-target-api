export interface RetryJob {
  id: string;
  run: () => Promise<string>;
}

export async function drainRetryQueue(jobs: RetryJob[], delayMs = 2): Promise<string[]> {
  const results: string[] = [];
  for (const job of jobs) {
    let settled = false;
    let output = "";
    job.run().then((val) => {
      output = val;
      settled = true;
    });
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    if (settled) {
      results.push(output);
    } else {
      results.push(`TIMEOUT:${job.id}`);
    }
  }
  return results;
}
