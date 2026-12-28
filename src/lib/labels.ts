export const ORDER_STATUS = {
  NEW: "Yeni",
  CONFIRMED: "Təsdiqlənib",
  PREPARING: "Hazırlanır",
  SHIPPED: "Kuryerdədir",
  DELIVERED: "Çatdırılıb",
  CANCELLED: "Ləğv edilib",
} as const;
export type OrderStatusKey = keyof typeof ORDER_STATUS;
export const ORDER_FLOW: OrderStatusKey[] = ["NEW", "CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"];

export const PAYMENT_STATUS = {
  PENDING: "Gözləyir",
  PAID: "Ödənilib",
  FAILED: "Uğursuz",
  REFUNDED: "Qaytarılıb",
} as const;

export const PRODUCT_STATUS = { DRAFT: "Qaralama", ACTIVE: "Aktiv", ARCHIVED: "Arxiv" } as const;
export const CONNECTIVITY = { WIRED: "Kabelli", WIRELESS: "Simsiz", HYBRID: "Kabelli + simsiz" } as const;
export const LICENSE_STATUS = {
  CATALOG_ONLY: "Demo / kataloq (satış bağlı)",
  LICENSED_KEY: "Lisenziyalı Steam açarı",
  OFFICIAL_GIFT: "Rəsmi gift",
} as const;
export const REVIEW_STATUS = {
  PENDING: "Yoxlanılır",
  APPROVED: "Dərc olunub",
  REJECTED: "Rədd edilib",
} as const;

export const GENRES = [
  "Action",
  "Adventure",
  "RPG",
  "Horror",
  "Open World",
  "Story Rich",
  "Shooter",
  "Strategy",
  "Racing",
  "Co-op",
  "Indie",
  "Souls-like",
] as const;

export const SORTS = {
  populyar: "Populyarlıq",
  yeni: "Ən yenilər",
  ucuz: "Əvvəlcə ucuz",
  baha: "Əvvəlcə baha",
  endirim: "Ən böyük endirim",
} as const;
export type SortKey = keyof typeof SORTS;

export const ART_KINDS = {
  mouse: "Maus",
  keyboard: "Klaviatura",
  headset: "Qulaqlıq",
  mousepad: "Mousepad",
  set: "Set",
  mic: "Mikrofon",
  cable: "Kabel",
  game: "Oyun",
} as const;
export type ArtKind = keyof typeof ART_KINDS;
