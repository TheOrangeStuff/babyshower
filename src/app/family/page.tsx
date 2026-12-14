import { PageShell } from "@/components/page-shell";
import { canViewPrivate, currentFamilyMember, isAdmin } from "@/lib/session";
import { listPublishedAnnouncements } from "@/modules/family/service";
import { mediaUrl } from "@/modules/media/service";
import { LoginForm, SignOutButton } from "./forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Family album" };

/** Private area. Access is checked on the server for every request, whatever the homepage shows. */
export default async function FamilyPage() {
  if (!(await canViewPrivate())) {
    return (
      <PageShell title="Family album" subtitle="Private announcements and photos">
        <div className="card">
          <p>This area is for family and close friends. Enter the email address the family added for you and we&apos;ll send a one-time sign-in link.</p>
          <LoginForm />
        </div>
      </PageShell>
    );
  }
  const [member, admin, announcements] = await Promise.all([currentFamilyMember(), isAdmin(), listPublishedAnnouncements()]);
  return (
    <PageShell title="Family album" subtitle={member?.name ? `Welcome, ${member.name}` : "Welcome"}>
      {announcements.length === 0 && <p className="notice">Nothing here yet. Check back soon!</p>}
      {announcements.map((a) => (
        <article key={a.id} className="card announcement">
          <h2>{a.title}</h2>
          <time dateTime={a.publishedAt!.toISOString()}>
            {new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(a.publishedAt!)}
          </time>
          <p style={{ whiteSpace: "pre-line", marginTop: "0.75rem" }}>{a.body}</p>
          {a.photos.length > 0 && (
            <div className="photo-grid">
              {a.photos.map((p) => (
                <a key={p.mediaId} href={mediaUrl(p.mediaId)} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- private media is served by an authorised route */}
                  <img src={mediaUrl(p.mediaId)} alt={`Photo from ${a.title}`} loading="lazy" />
                </a>
              ))}
            </div>
          )}
        </article>
      ))}
      {member && !admin && <SignOutButton />}
    </PageShell>
  );
}
