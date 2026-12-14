import "server-only";
import { db } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

/** Stores an uploaded image. Returns the media id, null when no file was chosen, or throws a user-facing message. */
export async function saveImageUpload(file: FormDataEntryValue | null, isPrivate: boolean): Promise<string | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (!ALLOWED.has(file.type)) throw new Error("Images must be JPEG, PNG, WebP or GIF.");
  if (file.size > MAX_BYTES) throw new Error("Images must be 4 MB or smaller. Please resize and try again.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const media = await db.media.create({ data: { filename: file.name.slice(0, 200), mimeType: file.type, bytes, private: isPrivate } });
  return media.id;
}

export function mediaUrl(id: string) {
  return `/media/${id}`;
}
