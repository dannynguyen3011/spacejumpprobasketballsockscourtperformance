import { FREE_SHIP_THRESHOLD, PROMOS, SHIPPING_FEE, type Promo } from '../data/catalog';

export const formatVND = (n: number) => `${Math.round(n).toLocaleString('vi-VN')}đ`;

export interface Totals {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  freeShipRemaining: number;
}

export function findPromo(code: string): Promo | undefined {
  return PROMOS.find((p) => p.code === code.trim().toUpperCase());
}

/** Kiểm tra mã có áp dụng được với tạm tính hiện tại không; trả về thông báo lỗi nếu không. */
export function validatePromo(promo: Promo | undefined, subtotal: number): string | null {
  if (!promo) return 'Mã không hợp lệ. Thử SPACEJUMP20 hoặc BALLER10.';
  if (promo.minSubtotal && subtotal < promo.minSubtotal)
    return `Mã ${promo.code} áp dụng cho đơn từ ${formatVND(promo.minSubtotal)}.`;
  return null;
}

export function computeTotals(subtotal: number, promoCode: string | null, forceFreeShip = false): Totals {
  const promo = promoCode ? findPromo(promoCode) : undefined;
  let discount = 0;
  if (promo && !validatePromo(promo, subtotal)) {
    discount = promo.type === 'fixed' ? promo.value : Math.round((subtotal * promo.value) / 100);
    if (promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
    discount = Math.min(discount, subtotal);
  }
  const freeShip = forceFreeShip || subtotal >= FREE_SHIP_THRESHOLD;
  const shipping = subtotal === 0 || freeShip ? 0 : SHIPPING_FEE;
  return {
    subtotal,
    shipping,
    discount,
    total: Math.max(0, subtotal - discount + shipping),
    freeShipRemaining: Math.max(0, FREE_SHIP_THRESHOLD - subtotal),
  };
}
