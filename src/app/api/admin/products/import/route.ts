import { api } from "@/server/api";
import { audit } from "@/server/audit";
import { assertAdmin } from "@/server/auth";
import { refreshStore } from "@/server/cache";
import { AppError } from "@/server/errors";
import { importProducts } from "@/server/products";

export const POST = api(async (req) => {
  const admin = await assertAdmin();
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new AppError("CSV faylı seçilməyib.");
  if (file.size > 3_000_000) throw new AppError("CSV 3 MB-dan böyük olmamalıdır.", 413);
  const result = await importProducts(await file.text());
  if (!result.errors.length) {
    await audit(
      admin.id,
      "import",
      "product",
      null,
      `${result.created} yeni, ${result.updated} yenilənən məhsul`,
    );
    refreshStore();
  }
  return result;
});
