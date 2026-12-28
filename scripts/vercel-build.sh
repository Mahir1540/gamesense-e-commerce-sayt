#!/bin/sh
# Preview deploy-ları canlı bazanı dəyişməsin deyə miqrasiya yalnız production-da işləyir.
set -e
prisma generate
if [ "$VERCEL_ENV" = "production" ]; then
  prisma migrate deploy
  tsx scripts/bootstrap.ts
fi
next build
