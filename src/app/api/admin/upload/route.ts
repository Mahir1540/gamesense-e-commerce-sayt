import { api } from "@/server/api";
import { assertAdmin } from "@/server/auth";
import { AppError } from "@/server/errors";
import { MAX_UPLOAD, storeImage } from "@/server/storage";

export const POST = api(async (req) => {
  await assertAdmin();
  if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD + 10_000)
    throw new AppError("Şəkil 4 MB-dan böyük olmamalıdır.", 413);
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new AppError("Şəkil seçilməyib.");
  return { url: await storeImage(file) };
});
