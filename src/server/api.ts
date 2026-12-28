import "server-only";
import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { AppError } from "./errors";
import { toFailure } from "./handle";

/** Kənar saytdan göndərilən yazma sorğularını rədd edir (CSRF). */
function assertSameOrigin(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) throw new AppError("Sorğu qəbul edilmədi.", 403);
}

export function api<C = unknown>(handler: (req: Request, ctx: C) => Promise<Response | object | null>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      assertSameOrigin(req);
      const result = await handler(req, ctx);
      return result instanceof Response ? result : NextResponse.json(result);
    } catch (error) {
      unstable_rethrow(error);
      const { status, ...body } = toFailure(error);
      return NextResponse.json(body, { status });
    }
  };
}

export async function readJson(req: Request): Promise<unknown> {
  const text = await req.text();
  if (text.length > 100_000) throw new AppError("Sorğu çox böyükdür.", 413);
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("Sorğu formatı yanlışdır.");
  }
}
