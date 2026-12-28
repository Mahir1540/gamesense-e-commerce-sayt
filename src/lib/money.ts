/** Bütün məbləğlər qəpiklə (tam ədəd) saxlanılır. */
export function formatMoney(qepik: number): string {
  const sign = qepik < 0 ? "-" : "";
  const abs = Math.abs(Math.round(qepik));
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  const cents = abs % 100;
  return `${sign}${whole}${cents ? `,${String(cents).padStart(2, "0")}` : ""}\u00a0₼`;
}

/** "1 299,90" / "1299.9" / 1299.9 → 129990. Yanlış dəyərdə null. */
export function parseMoney(input: string | number): number | null {
  const text = String(input)
    .replace(/[\s\u00a0₼]/g, "")
    .replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

export function moneyInput(qepik: number | null | undefined): string {
  return qepik == null ? "" : (qepik / 100).toFixed(2);
}

export function discountPercent(price: number, oldPrice: number | null | undefined): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
