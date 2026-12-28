/** Azərbaycan nömrəsini +994XXXXXXXXX formatına salır; yanlışdırsa null. */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("994") ? digits.slice(3) : digits.replace(/^0/, "");
  return /^\d{9}$/.test(local) ? `+994${local}` : null;
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
