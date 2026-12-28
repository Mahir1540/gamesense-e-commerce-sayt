import { expect, test } from "@playwright/test";

test("mobil: alt naviqasiya, menyu, filter və üfüqi sürüşmənin olmaması", async ({ page }) => {
  for (const path of [
    "/",
    "/mehsullar",
    "/mehsul/aula-f75",
    "/sebet",
    "/steam-oyunlari",
    "/melumat/catdirilma-ve-qaytarilma",
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      path,
    ).toBeLessThanOrEqual(0);
  }
  await page.goto("/");
  await page.getByRole("button", { name: "Menyunu aç" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Klaviatura" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Klaviatura" })).toBeVisible();
  await page.getByRole("button", { name: /Filter/ }).click();
  await page.getByRole("dialog").getByLabel("Razer", { exact: true }).check();
  await page.getByRole("button", { name: "Nəticələri göstər" }).click();
  await expect(page).toHaveURL(/brend=razer/);
  await page
    .getByRole("navigation", { name: "Mobil naviqasiya" })
    .getByRole("link", { name: "Səbət" })
    .click();
  await expect(page.getByText("Səbətin boşdur")).toBeVisible();
});
