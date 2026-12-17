export interface RetryJob {
  id: string;
  run: () => Promise<string>;
}

export async function drainRetryQueue(jobs: RetryJob[], delayMs = 2): Promise<string[]> {
  const results: string[] = [];
  for (const job of jobs) {
    try {
      const val = await job.run();
      results.push(val);
    } catch {
      results.push(`TIMEOUT:${job.id}`);
    }
  }
  return results;
}
