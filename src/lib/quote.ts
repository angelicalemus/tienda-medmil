import type { QuoteRate } from "./types";

export function calcQuote(price: number, qty: number, rate?: QuoteRate) {
  const p = Math.max(0, price || 0);
  const q = Math.max(1, Math.floor(qty || 1));
  const subtotal = p * q;
  const commission = rate ? subtotal * (rate.commission_percent / 100) : 0;
  const fee = rate ? rate.fixed_fee * q : 0;
  const total = Math.round((subtotal + commission + fee) * 100) / 100;
  return { subtotal, commission, fee, total, qty: q };
}
