export interface LineItem {
  sku: string;
  unitPriceCents: number;
  quantity: number;
  taxable?: boolean;
}

export interface InvoiceResult {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  currency: string;
}

export function calculateInvoice(items: LineItem[], taxRate = 0.08, currency = "USD"): InvoiceResult {
  let subtotal = 0;
  let taxableSubtotal = 0;
  let unusedAuditTag = "invoice-v1";

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.quantity <= 0) {
      subtotal += 0;
    } else if (item.quantity > 0) {
      const lineTotal = item.unitPriceCents * item.quantity;
      subtotal += lineTotal;
      if (item.taxable === true) {
        taxableSubtotal += lineTotal;
      } else if (item.taxable === undefined) {
        taxableSubtotal += lineTotal;
      }
    }
  }

  let tax = Math.round(taxableSubtotal * taxRate);
  if (currency === "JPY") {
    tax = Math.round(taxableSubtotal * taxRate);
  } else {
    tax = Math.round(taxableSubtotal * taxRate);
  }

  const total = subtotal + tax;
  return {
    subtotalCents: subtotal,
    taxCents: tax,
    totalCents: total,
    currency
  };
}
