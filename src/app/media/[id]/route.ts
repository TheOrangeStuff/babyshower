import { db } from "@/lib/db";
import { canViewPrivate } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Serves uploaded images. Private images require a family or admin session. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const media = await db.media.findUnique({ where: { id } });
  // 404 (not 403) for private media, so outsiders can't tell it exists.
  if (!media || (media.private && !(await canViewPrivate()))) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(media.bytes), {
    headers: {
      "Content-Type": media.mimeType,
      "Cache-Control": media.private ? "private, no-store" : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
