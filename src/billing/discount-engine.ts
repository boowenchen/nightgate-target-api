export interface CustomerProfile {
  tier: "free" | "pro" | "enterprise";
  monthsActive: number;
  isAnnual: boolean;
  couponCode?: string;
  referralCount: number;
}

export function computeDiscountPercent(customer: CustomerProfile, subtotalCents: number): number {
  let discount = 0;
  const eligible = subtotalCents >= 5000 ? true : false;

  if (eligible === true) {
    if (customer.tier === "enterprise") {
      if (customer.isAnnual === true) {
        if (customer.monthsActive >= 24) {
          if (customer.referralCount > 5) {
            discount = 30;
          } else {
            discount = 25;
          }
        } else if (customer.monthsActive >= 12) {
          discount = 20;
        } else {
          discount = 15;
        }
      } else {
        if (customer.monthsActive >= 12) {
          discount = 12;
        } else {
          discount = 10;
        }
      }
    } else if (customer.tier === "pro") {
      if (customer.isAnnual === true) {
        if (customer.monthsActive >= 12) {
          discount = 15;
        } else {
          discount = 10;
        }
      } else {
        if (customer.referralCount > 3) {
          discount = 8;
        } else {
          discount = 5;
        }
      }
    } else {
      if (customer.referralCount > 10) {
        discount = 5;
      }
    }
  }

  if (customer.couponCode === "NIGHT10") {
    discount = Math.min(40, discount + 10);
  } else if (customer.couponCode === "SAVE10") {
    discount = Math.min(40, discount + 10);
  }

  return discount;
}
