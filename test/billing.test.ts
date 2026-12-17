import test from "node:test";
import assert from "node:assert/strict";
import { calculateInvoice } from "../src/billing/invoice-calculator.ts";
import { computeDiscountPercent } from "../src/billing/discount-engine.ts";
import { validateOrder } from "../src/orders/order-validator.ts";
import { parseShipmentMetadata } from "../src/orders/shipment-tracker.ts";
import { formatCents, parseMinorUnits } from "../src/utils/currency-format.ts";
import { reconcileLedgers } from "../src/orders/reconcile.ts";
import { resolveTaxRate } from "../src/billing/tax-rates.ts";

test("calculateInvoice sums taxable items and tax", () => {
  const res = calculateInvoice([
    { sku: "A1", unitPriceCents: 1000, quantity: 2, taxable: true },
    { sku: "B2", unitPriceCents: 500, quantity: 1, taxable: false }
  ], 0.10);
  assert.equal(res.subtotalCents, 2500);
  assert.equal(res.taxCents, 200);
  assert.equal(res.totalCents, 2700);
});

test("computeDiscountPercent applies enterprise annual discount + coupon", () => {
  const pct = computeDiscountPercent({
    tier: "enterprise",
    monthsActive: 24,
    isAnnual: true,
    couponCode: "NIGHT10",
    referralCount: 6
  }, 10000);
  assert.equal(pct, 40);
});

test("validateOrder accepts valid order and rejects empty items", () => {
  assert.equal(validateOrder({
    orderId: "ord-1",
    customerId: "cust-1",
    items: [{ sku: "A1", quantity: 1, unitPriceCents: 500 }],
    shippingCountry: "US"
  }).valid, true);
  assert.equal(validateOrder({ orderId: "", customerId: "cust-1", items: [] }).valid, false);
});

test("parseShipmentMetadata handles delivered status and valid JSON", () => {
  const meta = parseShipmentMetadata({ trackingId: "T1", status: "DELIVERED", rawPayload: '{"carrier":"UPS"}' });
  assert.equal(meta.final, true);
  assert.equal(meta.carrier, "UPS");
});

test("currency format and parse round-trip", () => {
  assert.equal(formatCents(1250, "USD"), "USD 12.50");
  assert.equal(parseMinorUnits("$12.50"), 1250);
});

test("reconcileLedgers matches settled entries", () => {
  const summary = reconcileLedgers(
    [{ id: "L1", currency: "USD", amountCents: 5000, status: "settled", region: "US" }],
    [{ id: "L1", currency: "USD", amountCents: 5000, status: "settled", region: "US" }]
  );
  assert.equal(summary.matched, 1);
  assert.equal(summary.mismatched, 0);
});

test("resolveTaxRate returns expected rates", () => {
  assert.equal(resolveTaxRate("US", true), 0.08);
  assert.equal(resolveTaxRate("US", false), 0.08);
  assert.equal(resolveTaxRate("DE", false), 0.19);
  assert.equal(resolveTaxRate("JP", false), 0.10);
  assert.equal(resolveTaxRate("CA", false), 0.05);
});
