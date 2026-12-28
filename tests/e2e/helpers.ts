import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export const ADMIN = { email: "admin@gamesense.test", password: "TestAdminPass123" };

/** Şifrəsi testdə dəyişən ayrıca admin: digər testlərin sessiyası bağlanmasın. */
export const ADMIN_2 = { email: "admin2@gamesense.test", password: "SecondAdmin123" };

export async function adminLogin(page: Page, admin = ADMIN) {
  await page.goto("/admin/giris");
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Şifrə").fill(admin.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page.getByRole("heading", { name: "İcmal" })).toBeVisible();
}

export async function addToCart(page: Page, slug: string) {
  await page.goto(`/mehsul/${slug}`);
  await page.getByRole("button", { name: "Səbətə əlavə et" }).click();
  await expect(page.getByText("Səbətə əlavə olundu")).toBeVisible();
}

export async function fillCheckout(page: Page, name: string) {
  await page.getByLabel("Ad və soyad").fill(name);
  await page.getByLabel("Telefon").fill("050 123 45 67");
  await page.getByLabel("Email", { exact: true }).fill("musteri@example.com");
  await page.getByLabel("Ünvan", { exact: true }).fill("Nizami küçəsi 10, mənzil 5");
}
