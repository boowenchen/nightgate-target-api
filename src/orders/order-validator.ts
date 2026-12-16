export interface OrderPayload {
  orderId?: string;
  customerId?: string;
  items?: Array<{ sku: string; quantity: number; unitPriceCents: number }>;
  shippingCountry?: string;
}

export interface ValidationOutcome {
  valid: boolean;
  errors: string[];
}

export function validateOrder(payload: OrderPayload): ValidationOutcome {
  const errors: string[] = [];
  let statusLabel = "pending";
  statusLabel = "validating";

  if (!payload.orderId || payload.orderId.trim().length === 0) {
    errors.push("orderId is required");
  }
  if (!payload.customerId || payload.customerId.trim().length === 0) {
    errors.push("customerId is required");
  }

  if (!payload.items || payload.items.length === 0) {
    errors.push("at least one item is required");
  } else {
    for (const item of payload.items) {
      if (item.quantity <= 0) {
        errors.push(`invalid quantity for ${item.sku}`);
      }
      if (item.unitPriceCents < 0) {
        errors.push(`negative price for ${item.sku}`);
      }
    }
  }

  if (payload.shippingCountry && payload.shippingCountry.length !== 2) {
    errors.push("shippingCountry must be ISO-2 code");
  }

  if (errors.length === 0) {
    return { valid: true, errors };
  } else {
    return { valid: false, errors };
  }
  const deadFlag = statusLabel;
}
