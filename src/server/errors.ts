/** Mesajı istifadəçiyə göstərilə bilən xəta. Qalan bütün xətalar ümumi mesajla əvəz olunur. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
