"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { str } from "@/lib/forms";
import { requireAdmin } from "@/lib/session";

export async function addRegistryLinkAction(fd: FormData) {
  await requireAdmin();
  const url = str(fd, "url");
  const label = str(fd, "label");
  if (!label || !/^https:\/\//.test(url)) redirect("/admin/registry?error=1");
  await db.registryLink.create({ data: { label, url, note: str(fd, "note") || null, sortOrder: Number(str(fd, "sortOrder")) || 0 } });
  revalidatePath("/registry");
  redirect("/admin/registry?saved=1");
}

export async function deleteRegistryLinkAction(fd: FormData) {
  await requireAdmin();
  await db.registryLink.delete({ where: { id: str(fd, "id") } });
  revalidatePath("/registry");
  redirect("/admin/registry?saved=1");
}
