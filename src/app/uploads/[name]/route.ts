import { readLocalImage } from "@/server/storage";

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const file = await readLocalImage((await ctx.params).name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
