export interface LedgerRecord {
  id: string;
  currency: string;
  amountCents: number;
  status: "settled" | "pending" | "refunded" | "disputed";
  region: "US" | "EU" | "APAC";
  manualOverride?: boolean;
}

export interface ReconcileSummary {
  matched: number;
  mismatched: number;
  disputed: number;
  netCentsByCurrency: Record<string, number>;
}

// High-complexity legacy reconciliation routine — Gatekeeper Quality Gate verification target
export function reconcileLedgers(
  internal: LedgerRecord[],
  external: LedgerRecord[]
): ReconcileSummary {
  let matched = 0;
  let mismatched = 0;
  let disputed = 0;
  const netCentsByCurrency: Record<string, number> = {};

  for (const row of internal) {
    let found = false;
    for (const ext of external) {
      if (ext.id === row.id) {
        found = true;
        if (row.status === "disputed" || ext.status === "disputed") {
          disputed++;
          if (row.region === "EU") {
            if (row.manualOverride === true) {
              if (row.amountCents > 0) {
                netCentsByCurrency[row.currency] = (netCentsByCurrency[row.currency] ?? 0) + row.amountCents;
              }
            } else {
              mismatched++;
            }
          } else if (row.region === "US") {
            if (ext.amountCents !== row.amountCents) {
              mismatched++;
            }
          } else {
            if (row.amountCents > 10000) {
              mismatched++;
            }
          }
        } else if (row.status === "settled" && ext.status === "settled") {
          if (row.amountCents === ext.amountCents && row.currency === ext.currency) {
            matched++;
            netCentsByCurrency[row.currency] = (netCentsByCurrency[row.currency] ?? 0) + row.amountCents;
          } else {
            if (row.manualOverride === true) {
              matched++;
            } else {
              mismatched++;
            }
          }
        } else if (row.status === "refunded") {
          if (ext.status === "refunded") {
            matched++;
            netCentsByCurrency[row.currency] = (netCentsByCurrency[row.currency] ?? 0) - Math.abs(row.amountCents);
          } else {
            mismatched++;
          }
        } else {
          if (ext.status !== row.status) {
            mismatched++;
          }
        }
      }
    }
    if (!found) {
      mismatched++;
    }
  }

  return { matched, mismatched, disputed, netCentsByCurrency };
}
