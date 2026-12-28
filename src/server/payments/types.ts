export interface PaymentOrder {
  id: string;
  number: string;
  accessToken: string;
  total: number;
}

export interface PaymentResult {
  orderNumber: string;
  providerRef: string;
  amount: number;
  status: "PAID" | "FAILED";
}

/**
 * Yeni ödəniş sistemi əlavə etmək üçün bu interfeysi reallaşdırıb index.ts-dəki siyahıya yazmaq kifayətdir.
 */
export interface PaymentProvider {
  code: string;
  label: string;
  description: string;
  /** Yalnız çatdırılan mallar üçün (rəqəmsal məhsulda göstərilmir). */
  shippingOnly?: boolean;
  /** API açarları yoxdursa false: üsul nə göstərilir, nə də qəbul edilir. */
  isEnabled(): boolean;
  /** Onlayn üsullar ödəniş səhifəsinin ünvanını qaytarır, nağd üsullar null. */
  start(order: PaymentOrder): Promise<string | null>;
  /** İmzası yoxlanmış bildiriş; imza yanlışdırsa null. */
  verifyWebhook?(req: Request): Promise<PaymentResult | null>;
}
