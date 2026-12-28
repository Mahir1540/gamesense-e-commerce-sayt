import { expect, test } from "@playwright/test";
import { ADMIN_2, addToCart, adminLogin, fillCheckout } from "./helpers";

test("admin sahəsi girişsiz və müştəri hesabı ilə bağlıdır", async ({ page, request }) => {
  await page.goto("/admin/mehsullar");
  await expect(page).toHaveURL(/\/admin\/giris/);
  expect((await request.get("/api/admin/products/export")).status()).toBe(401);
  expect(
    (await request.get("/api/admin/products/export", { headers: { cookie: "gs_admin=saxta" } })).status(),
  ).toBe(401);
  await page.goto("/qeydiyyat");
  await page.getByLabel("Ad və soyad").fill("Sadə Müştəri");
  await page.getByLabel("Email", { exact: true }).first().fill("sade@example.com");
  await page.getByLabel("Şifrə").fill("Musteri2026");
  await page.getByRole("button", { name: "Hesab yarat" }).click();
  await expect(page).toHaveURL(/\/hesab/);
  await page.goto("/admin/giris");
  await page.getByLabel("Email").fill("sade@example.com");
  await page.getByLabel("Şifrə").fill("Musteri2026");
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page.getByText("Email və ya şifrə yanlışdır.")).toBeVisible();
});

test("məhsul: yaratma, şəkil yükləmə, saytda görünmə, silmə və bərpa", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/mehsullar/yeni");
  await page.getByLabel("Məhsul adı").fill("Test Maus Şimşək");
  await page.getByLabel("SKU", { exact: true }).fill("TEST-1");
  await page.getByLabel("Kateqoriya").selectOption({ label: "Maus" });
  await page.getByLabel("Status").selectOption("ACTIVE");
  await page.getByLabel("Qiymət, ₼", { exact: true }).fill("80");
  await page.getByLabel("Köhnə qiymət, ₼").fill("100");
  await expect(page.getByText("Endirim: 20%")).toBeVisible();
  await page.getByLabel("Stok sayı").fill("7");
  await page.locator('input[type="file"]').setInputFiles({
    name: "saxta.png",
    mimeType: "image/png",
    buffer: Buffer.from("<script>alert(1)</script>"),
  });
  await expect(page.getByText(/Yalnız JPG, PNG, WebP/)).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles("src/app/apple-icon.png");
  await expect(page.getByText("Əsas şəkil")).toBeVisible();
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(page).toHaveURL(/\/admin\/mehsullar$/);
  await page.goto("/mehsul/test-maus-simsek");
  await expect(page.getByRole("heading", { level: 1, name: "Test Maus Şimşək" })).toBeVisible();
  await expect(page.locator("main img").first()).toHaveJSProperty("complete", true);
  expect(
    await page
      .locator("main img")
      .first()
      .evaluate((i: HTMLImageElement) => i.naturalWidth),
  ).toBeGreaterThan(0);

  await page.goto("/admin/mehsullar?q=TEST-1");
  await page.getByRole("button", { name: "Test Maus Şimşək: sil" }).click();
  await page.getByRole("button", { name: "Məhsulu sil" }).click();
  await expect(page.getByText("Nəticə yoxdur")).toBeVisible();
  expect((await page.request.get("/mehsul/test-maus-simsek")).status()).toBe(404);
  await page.goto("/admin/mehsullar?q=TEST-1&status=DELETED");
  await page.getByRole("button", { name: "Bərpa et" }).click();
  await expect(page.getByText("Qaralama kimi bərpa olundu")).toBeVisible();
});

test("toplu qiymət və stok, CSV export/import", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/mehsullar?q=Bloody");
  await page.getByLabel("Hamısını seç").check();
  await page.getByLabel("Dəyər").fill("10");
  await page.getByRole("button", { name: "Tətbiq et" }).click();
  await expect(page.getByLabel("Bloody V8M Max: qiyməti dəyiş, ₼")).toHaveValue("49.50");
  await page.getByLabel("Bloody G575: seç").check();
  await page.getByLabel("Toplu əməliyyat").selectOption("stock_add");
  await page.getByLabel("Dəyər").fill("4");
  await page.getByRole("button", { name: "Tətbiq et" }).click();
  await expect(
    page.getByRole("row", { name: /Bloody G575/ }).getByRole("cell", { name: "4", exact: true }),
  ).toBeVisible();

  const csv = await (await page.request.get("/api/admin/products/export")).text();
  expect(csv).toContain("BL-V8MMAX");
  await page.goto("/admin/mehsullar/import");
  const upload = async (content: string) => {
    await page
      .getByLabel("CSV faylı")
      .setInputFiles({ name: "p.csv", mimeType: "text/csv", buffer: Buffer.from(content) });
    await page.getByRole("button", { name: "Import et" }).click();
  };
  await upload(csv);
  await expect(page.getByText(/Hazırdır: 0 yeni, \d+ yenilənən/)).toBeVisible();
  await upload("sku,price\nBL-V8MMAX,abc");
  await expect(page.getByText("Heç nə dəyişdirilmədi")).toBeVisible();
  await upload("sku;price\nBL-V8MMAX;44,90");
  await expect(page.getByText("Hazırdır: 0 yeni, 1 yenilənən")).toBeVisible();
  await page.goto("/admin/mehsullar?q=BL-V8MMAX");
  await expect(page.getByLabel("Bloody V8M Max: qiyməti dəyiş, ₼")).toHaveValue("44.90");
});

test("oyun lisenziyası yazıldıqdan sonra satışa açılır", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/oyunlar?q=Portal");
  await page.getByRole("link", { name: "Portal 2", exact: true }).click();
  await page.getByLabel("Lisenziya növü").selectOption("LICENSED_KEY");
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(
    page.getByText("Satışı açmaq üçün müqavilə və ya distribütor istinadını yazın").first(),
  ).toBeVisible();
  await page.getByLabel("Hüququn istinadı").fill("Distribütor X, müqavilə 12/2026");
  await page.getByLabel("Mövcuddur").check();
  await page.getByLabel("Açar / gift sayı").fill("3");
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(page).toHaveURL(/\/admin\/oyunlar$/);
  await page.goto("/steam-oyunlari/portal-2");
  await page.getByRole("button", { name: "Səbətə əlavə et" }).click();
  await page.goto("/sifaris");
  await expect(page.getByText("Rəqəmsal çatdırılma")).toBeVisible();
  await expect(page.getByText("Çatdırılmada nağd")).toHaveCount(0);
  await expect(page.getByLabel("Ünvan", { exact: true })).toHaveCount(0);
});

test("sifariş statusu, ləğvdə stokun qayıtması və jurnal", async ({ page }) => {
  await addToCart(page, "razer-seiren-v3-mini"); // stok 8
  await page.goto("/sifaris");
  await fillCheckout(page, "Status Müştəri");
  await page.getByRole("button", { name: "Sifarişi təsdiqlə" }).click();
  const number = await page.getByTestId("order-number").innerText();
  await adminLogin(page);
  const stock = async (n: string) => {
    await page.goto("/admin/mehsullar?q=RZ-SV3M");
    await expect(page.getByRole("cell", { name: n, exact: true })).toBeVisible();
  };
  await stock("7");
  await page.goto(`/admin/sifarisler?q=${number}`);
  await page.getByRole("link", { name: number }).click();
  await page.getByRole("button", { name: "Təsdiqlənib" }).click();
  await expect(page.getByRole("button", { name: "Kuryerdədir" })).toBeVisible();
  await page.getByRole("button", { name: "Ləğv et" }).click();
  await page.getByRole("button", { name: "Sifarişi ləğv et" }).click();
  await expect(page.getByText("Bu sifariş yekunlaşıb")).toBeVisible();
  await stock("8");
  await page.goto("/admin/jurnal");
  await expect(page.getByText("status: CONFIRMED → CANCELLED")).toBeVisible();
});

test("kupon, banner, parametr dəyişikliyi saytda dərhal görünür; açıq tema", async ({ page }) => {
  await adminLogin(page);
  await page.goto("/admin/kuponlar");
  await page.getByRole("button", { name: "Yeni kupon" }).click();
  await page.getByLabel("Kod").fill("yay15");
  await page.getByLabel("Dəyər").fill("15");
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(page.getByRole("cell", { name: "YAY15", exact: true })).toBeVisible();

  await page.goto("/admin/bannerler");
  await page.getByRole("button", { name: /Bakı daxilində.*redaktə et/ }).click();
  await page.getByLabel("Başlıq").fill("Yeni elan mətni");
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(page.getByRole("cell", { name: "Yeni elan mətni", exact: true })).toBeVisible();

  await page.goto("/admin/parametrler");
  await page.getByLabel("Telefon", { exact: true }).fill("+994 00 111 22 33");
  await page.getByRole("button", { name: "Yadda saxla" }).click();
  await expect(page.getByText("Parametrlər yadda saxlanıldı")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Yeni elan mətni")).toBeVisible();
  await expect(page.getByRole("contentinfo").getByText("+994 00 111 22 33")).toBeVisible();

  await page.goto("/admin");
  await page.getByRole("button", { name: "Açıq görünüş" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("admin şifrəsini paneldən dəyişir, köhnə sessiya və şifrə bağlanır", async ({ page, browser }) => {
  const other = await (await browser.newContext()).newPage();
  await adminLogin(other, ADMIN_2);
  await adminLogin(page, ADMIN_2);
  await page.goto("/admin/sifre");
  const submit = async (current: string, next: string, repeat = next) => {
    await page.getByLabel("Hazırkı şifrə").fill(current);
    await page.getByLabel("Yeni şifrə", { exact: true }).fill(next);
    await page.getByLabel("Yeni şifrə, təkrar").fill(repeat);
    await page.getByRole("button", { name: "Şifrəni dəyiş" }).click();
  };
  const next = "ChangedAdmin456";
  await submit(ADMIN_2.password, "qisa");
  await expect(page.getByText("Admin şifrəsi ən azı 12 simvol olmalıdır")).toBeVisible();
  await submit(ADMIN_2.password, next, "BasqaSifre789");
  await expect(page.getByText("Şifrələr eyni deyil")).toBeVisible();
  await submit("YanlisSifre123", next);
  await expect(page.getByText("Hazırkı şifrə yanlışdır.")).toBeVisible();
  await submit(ADMIN_2.password, next);
  await expect(page.getByText("Şifrə dəyişdirildi", { exact: true })).toBeVisible();

  await page.goto("/admin/jurnal");
  await expect(page.getByText("Admin şifrəsi dəyişdirildi").first()).toBeVisible();
  await other.goto("/admin");
  await expect(other).toHaveURL(/\/admin\/giris/);
  await other.getByLabel("Email").fill(ADMIN_2.email);
  await other.getByLabel("Şifrə").fill(ADMIN_2.password);
  await other.getByRole("button", { name: "Daxil ol" }).click();
  await expect(other.getByText("Email və ya şifrə yanlışdır.")).toBeVisible();
  await adminLogin(other, { email: ADMIN_2.email, password: next });
  await other.context().close();
});
