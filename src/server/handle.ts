import "server-only";
import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { ActionResult } from "@/lib/result";
import { AppError } from "./errors";

/** İstənilən xətanı təhlükəsiz istifadəçi mesajına çevirir; detallar yalnız server loquna düşür. */
export function toFailure(error: unknown): {
  error: string;
  status: number;
  fieldErrors?: Record<string, string>;
} {
  if (error instanceof AppError) return { error: error.message, status: error.status };
  if (error instanceof z.ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { error: error.issues[0]?.message ?? "Məlumatları yoxlayın", status: 422, fieldErrors };
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002")
      return { error: "Bu dəyər (SKU, slug, kod və ya email) artıq istifadə olunur.", status: 409 };
    if (error.code === "P2025") return { error: "Yazı tapılmadı. Səhifəni yeniləyin.", status: 404 };
    if (error.code === "P2003") return { error: "Seçilmiş əlaqəli yazı mövcud deyil.", status: 409 };
  }
  const id = randomUUID().slice(0, 8);
  console.error(`[error ${id}]`, error);
  return { error: `Gözlənilməz xəta baş verdi. Yenidən cəhd edin (kod: ${id}).`, status: 500 };
}

export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    unstable_rethrow(error);
    const { error: message, fieldErrors } = toFailure(error);
    return { ok: false, error: message, fieldErrors };
  }
}
