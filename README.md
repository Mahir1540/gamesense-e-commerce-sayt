# GameSense

Gaming aksesuarları və qanuni rəqəmsal oyunlar üçün onlayn mağaza və admin panel.

Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod, React Hook Form, TanStack Query.

## Saytı internetə çıxarmaq (Vercel + Neon)

Terminal lazım deyil. Cədvəlləri, ilk məhsulları və admini ilk deploy özü yaradır.

1. [vercel.com/new](https://vercel.com/new) səhifəsinə GitHub ilə daxil olun və bu repo-nu **Import** edin. Hələ **Deploy** basmayın.
2. **Environment Variables** bölməsinə yazın:

   | Ad                    | Dəyər                                                           |
   | --------------------- | --------------------------------------------------------------- |
   | `ADMIN_EMAIL`         | Admin panelə giriş emailiniz                                    |
   | `ADMIN_PASSWORD`      | Ən azı 12 simvol: böyük hərf, kiçik hərf və rəqəm               |
   | `DATABASE_URL`        | [Neon](https://neon.com)-da yaradılan bazanın **pooled** ünvanı |
   | `DIRECT_DATABASE_URL` | Həmin bazanın birbaşa (pooled olmayan) ünvanı                   |

   Neon-da region olaraq **Frankfurt** seçin: sayt da Frankfurtda işləyir (`vercel.json`). Bazanı Vercel-in **Storage** bölməsindən qoşsanız, baza ünvanları avtomatik yazılır.

3. **Deploy** basın. Bitəndə `https://<layihə>.vercel.app` açılır, admin panel `/admin` ünvanındadır.
4. Admin panelə girib **Parametrlər**də telefon, WhatsApp, ünvan və sosial linkləri yazın, demo qiymətləri öz qiymətlərinizlə əvəz edin.
5. Vercel-də `ADMIN_PASSWORD` dəyişənini silin. Admin artıq bazadadır.
6. Öz domeniniz üçün: **Settings → Domains**, sonra `APP_URL=https://domeniniz.az` yazıb yenidən deploy edin.

Şəkil yükləmək üçün Vercel-də Cloudinary və ya S3 mütləqdir (aşağıda). Kommersiya saytı üçün Vercel-in cari plan şərtlərini yoxlayın.

`main` branch-ına hər push yeni versiyanı yayımlayır. Preview deploy-lar bazada miqrasiya işlətmir, amma eyni `DATABASE_URL` verilibsə, canlı məlumatı görür. Dəyişənləri yalnız **Production** üçün yazın.

## Mühit dəyişənləri

Tam siyahı: [.env.example](.env.example). Açarları heç vaxt repo-ya yazmayın.

- **Şəkillər**: `STORAGE_DRIVER=cloudinary` və `CLOUDINARY_*`, yaxud `STORAGE_DRIVER=s3` və `S3_*` (AWS, Cloudflare R2). `S3_PUBLIC_URL` build zamanı da lazımdır.
- **Email**: `SMTP_*`, `EMAIL_FROM`. `ORDER_NOTIFY_EMAIL` yazsanız, yeni sifarişlər sizə də gəlir. SMTP yoxdursa, sifariş işləyir, amma məktub və şifrə bərpası göndərilmir.
- **Onlayn ödəniş**: `EPOINT_PUBLIC_KEY` və `EPOINT_PRIVATE_KEY`. İkisi də yazılmayana qədər kart seçimi görünmür. Epoint kabinetində nəticə ünvanı: `https://domeniniz.az/api/payments/epoint/webhook`. Açmazdan əvvəl test ödənişi edin. Başqa provayder üçün `src/server/payments/` qovluğuna `PaymentProvider` interfeysi ilə adapter əlavə edin.

## Lokal işə salma

Node.js 22.12+ və PostgreSQL 16 lazımdır.

```bash
createdb gamesense
cp .env.example .env
npm ci
npx prisma generate
npm run db:deploy
npm run db:bootstrap
npm run dev
```

`.env` faylında `DATABASE_URL`, `ADMIN_EMAIL` və `ADMIN_PASSWORD` olmalıdır. Sayt: http://localhost:3000

Admin şifrəsi paneldə **Şifrə** bölməsindən dəyişir. Admin yaratmaq və ya unudulmuş şifrəni yeniləmək:

```bash
ADMIN_EMAIL=siz@example.com ADMIN_PASSWORD='YeniGucluSifre1' npm run admin:create
```

## Docker ilə öz serverinizdə

`.env` faylında `POSTGRES_PASSWORD` (hərf və rəqəm), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_URL` yazın, sonra:

```bash
docker compose up -d --build
```

Sayt yalnız `127.0.0.1:3000`-da açılır. İnternetə HTTPS reverse proxy ilə çıxarın. Proxy müştəri IP-sini **özü** yazmalıdır, çünki giriş cəhdlərinin limiti ona əsaslanır. Caddy nümunəsi:

```
domeniniz.az {
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Real-IP {remote_host}
  }
}
```

## Miqrasiya və ehtiyat nüsxə

```bash
npm run db:migrate -- --name deyisiklik_adi   # lokal: yeni miqrasiya
npm run db:deploy                             # server: gözləyən miqrasiyalar
```

Hər yeniləmədən əvvəl nüsxə çıxarın (Neon-da daxili bərpa funksiyası da var):

```bash
pg_dump "$DIRECT_DATABASE_URL" --format=custom --file=gamesense.dump
```

Bərpa mövcud məlumatı əvəz edir:

```bash
pg_restore --clean --if-exists --no-owner --dbname="$DIRECT_DATABASE_URL" gamesense.dump
```

Prisma-dakı `?schema=public` hissəsini bu əmrlərdə ünvandan silin. Lokal şəkil yaddaşı istifadə edirsinizsə, `uploads` qovluğunu da saxlayın.

## Yoxlamalar

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

E2E testləri `TEST_DATABASE_URL` bazasını **sıfırlayır**. Ona görə bazanın adı `_test` ilə bitməlidir. GitHub Actions hər push-da hamısını işlədir.

## Steam oyunları və lisenziya

Bütün 50 oyun “demo / kataloq” rejimindədir və sifariş edilə bilmir. Bu, serverdə yoxlanılır. Satış üçün oyunun səhifəsində lisenziya növünü və müqavilə istinadını yazın, “Mövcuddur” seçin və stok verin. Yalnız satış hüququnuz olan açar və ya rəsmi gift satın. Açarlar avtomatik göndərilmir, müştəriyə özünüz çatdırırsınız.

## Quruluş

```
prisma/          sxem, miqrasiyalar, seed
scripts/         admin yaratma, ilk deploy
src/app/         səhifələr və API (admin: src/app/admin)
src/components/  store, admin və ui komponentləri
src/features/    server action-lar
src/lib/         qiymət, validasiya, format (serversiz məntiq)
src/server/      baza, auth, sifariş, ödəniş, şəkil, email
tests/           unit və E2E
```
