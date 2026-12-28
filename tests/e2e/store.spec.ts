import { expect, test } from "@playwright/test";
import { addToCart, fillCheckout } from "./helpers";

test("ana səhifə bölmələri və axtarış", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Gaming setup-ını yenilə" })).toBeVisible();
  for (const name of [
    "Nə axtarırsan?",
    "Həftənin məhsulları",
    "Kampaniyalar",
    "Ən çox satılanlar",
    "Yeni gələnlər",
    "Gaming setup paketləri",
    "Steam oyunları",
    "Seçim edə bilmirsən?",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await page.getByRole("searchbox", { name: "Məhsul axtar" }).fill("deathadder");
  await page.getByRole("link", { name: /Razer DeathAdder V3 Pro.*269/ }).click();
  await expect(page).toHaveURL(/\/mehsul\/razer-deathadder-v3-pro/);
  expect(errors).toEqual([]);
});

test("filter və sıralama URL-də saxlanılır", async ({ page }) => {
  await page.goto("/kateqoriya/maus");
  await expect(page.getByRole("status").filter({ hasText: "9 məhsul" })).toBeVisible();
  await page.getByRole("complementary", { name: "Filterlər" }).getByLabel("Logitech").check();
  await expect(page).toHaveURL(/brend=logitech/);
  await expect(page.getByRole("status").filter({ hasText: "2 məhsul" })).toBeVisible();
  await page.getByLabel("Sıralama").selectOption("ucuz");
  await expect(page).toHaveURL(/brend=logitech&sirala=ucuz/);
  await expect(page.locator("article h3").first()).toHaveText("Logitech G502 X");
});

test("məhsul səhifəsi: variant, seçilmiş, müqayisə, SEO", async ({ page }) => {
  await page.goto("/mehsul/aula-f75");
  await expect(page).toHaveTitle("Aula F75 | GameSense");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/mehsul\/aula-f75$/);
  await page.getByText("Mavi", { exact: true }).first().click();
  await expect(page.getByRole("radio", { name: /Mavi/ })).toBeChecked();
  await page.getByRole("button", { name: "Seçilmişlərə at" }).click();
  await page.getByRole("button", { name: "Müqayisə et" }).click();
  await page.goto("/muqayise");
  await expect(page.getByRole("columnheader", { name: /Aula F75/ })).toBeVisible();
  await page.goto("/secilmisler");
  await expect(page.locator("article").getByRole("heading", { name: "Aula F75" })).toBeVisible();
});

test("kataloq oyunu sifariş edilə bilmir, API də rədd edir", async ({ page }) => {
  await page.goto("/steam-oyunlari/elden-ring");
  await expect(page.getByText("kataloq rejimindədir")).toBeVisible();
  await expect(page.getByRole("button", { name: /Səbətə/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Rəsmi Steam səhifəsi" })).toHaveAttribute(
    "href",
    "https://store.steampowered.com/app/1245620/",
  );
  const id = await page.evaluate(
    async () =>
      ((await (await fetch("/api/search?q=elden")).json()) as { items: { id: string }[] }).items[0]!.id,
  );
  const quote = (await page.evaluate(
    async (productId) =>
      (
        await fetch("/api/cart/quote", {
          method: "POST",
          body: JSON.stringify({ lines: [{ productId, variantId: null, quantity: 1 }] }),
        })
      ).json(),
    id,
  )) as { lines: { problem: string }[]; totals: { total: number } };
  expect(quote.lines[0]!.problem).toContain("kataloqdadır");
  expect(quote.totals.total).toBe(0);
});

test("səbət, kupon, checkout və sifariş izləmə", async ({ page }) => {
  await addToCart(page, "logitech-g502-x");
  await page.goto("/sebet");
  await expect(page.getByTestId("total")).toHaveText(/^124\s₼$/); // 119 + 5 çatdırılma
  await page.getByRole("button", { name: "Artır" }).click();
  await expect(page.getByTestId("total")).toHaveText(/^238\s₼$/); // 150-dən yuxarı pulsuz
  await page.getByLabel("Kupon kodu").fill("gamer10");
  await page.getByRole("button", { name: "Tətbiq et" }).click();
  await expect(page.getByTestId("total")).toHaveText(/^214,20\s₼$/);
  await page.getByRole("link", { name: "Sifarişi rəsmiləşdir" }).click();
  await page.getByRole("button", { name: "Sifarişi təsdiqlə" }).click();
  await expect(page.getByText("Nömrəni 050 123 45 67 formatında yazın")).toBeVisible();
  await fillCheckout(page, "Test Müştəri");
  await page.getByRole("button", { name: "Sifarişi təsdiqlə" }).click();
  await expect(page.getByRole("heading", { name: "Sifarişiniz qəbul edildi" })).toBeVisible();
  const number = await page.getByTestId("order-number").innerText();
  await expect(page.getByTestId("total")).toHaveText(/^214,20\s₼$/);

  await page.goto(`/sifaris/tesdiq/${number}?t=sehv`);
  await expect(page.getByRole("heading", { name: "Bu səhifə tapılmadı" })).toBeVisible();
  await page.goto("/sebet");
  await expect(page.getByText("Səbətin boşdur")).toBeVisible();
  await page.goto("/sifaris-izle");
  await page.getByLabel("Sifariş nömrəsi").fill(number.toLowerCase());
  await page.getByLabel("Telefon").fill("0501234567");
  await page.getByRole("button", { name: "Statusa bax" }).click();
  await expect(page.getByRole("heading", { name: number })).toBeVisible();
});

test("WhatsApp sifarişi", async ({ page }) => {
  await addToCart(page, "hyperx-solocast");
  await page.goto("/sifaris");
  await fillCheckout(page, "WhatsApp Müştəri");
  await page.getByRole("button", { name: "WhatsApp ilə sifariş et" }).click();
  await expect(page.getByRole("link", { name: "WhatsApp-da göndər" })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\/994000000000\?text=.*GS-/,
  );
});

test("eyni anda gələn sifarişlər son məhsulu iki dəfə satmır", async ({ browser }) => {
  // Simsiz Setup: stok 2. Üç müştəri eyni anda birini alır.
  const pages = await Promise.all(
    [1, 2, 3].map(async (n) => {
      const page = await (await browser.newContext()).newPage();
      await addToCart(page, "simsiz-setup-logitech-g-pro-x");
      await page.goto("/sifaris");
      await fillCheckout(page, `Paralel ${n}`);
      return page;
    }),
  );
  await Promise.all(pages.map((p) => p.getByRole("button", { name: "Sifarişi təsdiqlə" }).click()));
  const outcomes = await Promise.all(
    pages.map(async (p) => {
      const ok = p.getByTestId("order-number"),
        bad = p.getByRole("alert").filter({ hasText: /stok/i }).first();
      await expect(ok.or(bad).first()).toBeVisible();
      return ok.isVisible();
    }),
  );
  expect(outcomes.filter(Boolean)).toHaveLength(2);
  await Promise.all(pages.map((p) => p.context().close()));
});

test("qeydiyyat, seçilmişlərin birləşməsi, ünvan və sifariş tarixçəsi", async ({ page }) => {
  await page.goto("/mehsul/hyperx-quadcast-s");
  await page.getByRole("button", { name: "Seçilmişlərə at" }).click();
  await page.goto("/hesab/sifarisler");
  await expect(page).toHaveURL(/\/giris\?next=/);
  await page.getByRole("link", { name: "Hesab yarat" }).click();
  await page.getByLabel("Ad və soyad").fill("Aysel Test");
  await page.getByLabel("Email", { exact: true }).first().fill("aysel@example.com");
  await page.getByLabel("Şifrə").fill("Gamer2026");
  await page.getByRole("button", { name: "Hesab yarat" }).click();
  await expect(page.getByRole("heading", { name: "Salam, Aysel" })).toBeVisible();
  await expect
    .poll(async () =>
      page.evaluate(
        async () =>
          (
            (await (await fetch("/api/wishlist", { method: "POST", body: '{"ids":[]}' })).json()) as {
              ids: string[];
            }
          ).ids.length,
      ),
    )
    .toBe(1);
  await page.goto("/hesab/unvanlar");
  await page.getByLabel("Ad (məs. Ev, İş)").fill("Ev");
  await page.getByLabel("Şəhər və ya rayon").fill("Bakı");
  await page.getByLabel("Küçə, bina, mənzil").fill("Təbriz küçəsi 7");
  await page.getByRole("button", { name: "Ünvanı əlavə et" }).click();
  await expect(page.getByText("Bakı, Təbriz küçəsi 7")).toBeVisible();
  await addToCart(page, "logitech-g640");
  await page.goto("/sifaris");
  await expect(page.getByLabel("Ünvan", { exact: true })).toHaveValue("Təbriz küçəsi 7");
  await page.getByLabel("Telefon").fill("0551112233");
  await page.getByRole("button", { name: "Sifarişi təsdiqlə" }).click();
  await expect(page.getByTestId("order-number")).toBeVisible();
  await page.goto("/hesab/sifarisler");
  await expect(page.getByText("Logitech G640 × 1")).toBeVisible();
});

test("təhlükəsizlik başlıqları, 404 və CSRF", async ({ request }) => {
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toMatch(/script-src 'self' 'nonce-/);
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  expect((await request.get("/mehsul/yoxdur")).status()).toBe(404);
  expect(
    (
      await request.post("/api/cart/quote", {
        data: { lines: [] },
        headers: { origin: "https://evil.example" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/wishlist", { data: { ids: [] }, headers: { origin: "http://localhost:3100" } })
    ).status(),
  ).toBe(401);
  expect(
    (await request.post("/api/payments/epoint/webhook", { form: { data: "x", signature: "y" } })).status(),
  ).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/mehsul/aula-f75");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
});
