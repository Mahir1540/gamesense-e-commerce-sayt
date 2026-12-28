import { api } from "@/server/api";
import { assertAdmin } from "@/server/auth";
import { exportProducts } from "@/server/products";

export const GET = api(async () => {
  await assertAdmin();
  return new Response(await exportProducts(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="gamesense-mehsullar.csv"',
      "Cache-Control": "no-store",
    },
  });
});
