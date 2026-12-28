# GameSense

Gaming aksesuarları və qanuni rəqəmsal oyunlar üçün onlayn mağaza: Next.js, TypeScript, Tailwind, PostgreSQL, Prisma.

## Lokal işə salma

Node.js 22+ və PostgreSQL 16 lazımdır.

```bash
cp .env.example .env        # DATABASE_URL-i yazın
npm ci
npm run db:deploy
npm run db:seed
ADMIN_EMAIL=siz@example.com ADMIN_PASSWORD='güclü-şifrə' npm run admin:create
npm run dev
```

Sayt: http://localhost:3000, admin panel: http://localhost:3000/admin
