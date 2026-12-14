import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { adminLogoutAction } from "@/modules/admin/auth-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

/** Every admin page and admin server action also calls requireAdmin() itself; this layout is not the only guard. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="admin">
      <nav className="admin-nav" aria-label="Admin">
        <Link href="/admin">Overview</Link>
        <Link href="/admin/homepage">Homepage</Link>
        <Link href="/admin/event">Event & family</Link>
        <Link href="/admin/rsvps">RSVPs</Link>
        <Link href="/admin/registry">Registry</Link>
        <Link href="/admin/meal-train">Meal train</Link>
        <Link href="/admin/subscribers">Subscribers</Link>
        <Link href="/admin/family">Family album</Link>
        <Link href="/admin/outbox">Email log</Link>
        <Link href="/" target="_blank">View site ↗</Link>
        <form action={adminLogoutAction}><button className="btn btn--ghost" type="submit">Sign out</button></form>
      </nav>
      <main id="main">{children}</main>
    </div>
  );
}
