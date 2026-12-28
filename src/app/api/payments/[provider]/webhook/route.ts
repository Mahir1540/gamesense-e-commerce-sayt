import { NextResponse } from "next/server";
import { toFailure } from "@/server/handle";
import { applyPayment } from "@/server/orders";
import { getProvider } from "@/server/payments";

/** Provayder serverindən gəlir, ona görə mənşə yox, imza yoxlanılır. */
export async function POST(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  try {
    const { provider } = await ctx.params;
    const adapter = getProvider(provider);
    if (!adapter?.verifyWebhook) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const result = await adapter.verifyWebhook(req);
    if (!result) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    await applyPayment(provider, result);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const { status, error: message } = toFailure(error);
    return NextResponse.json({ error: message }, { status });
  }
}
