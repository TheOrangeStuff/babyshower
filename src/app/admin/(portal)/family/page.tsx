import { Field, Saved, Toggle, type SearchParams } from "@/components/admin";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  addFamilyMemberAction, createAnnouncementAction, deleteAnnouncementAction, publishAnnouncementAction, removeFamilyMemberAction,
} from "@/modules/family/admin-actions";
import { mediaUrl } from "@/modules/media/service";

export const metadata = { title: "Family album" };

export default async function FamilyAdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const [members, announcements] = await Promise.all([
    db.familyMember.findMany({ orderBy: { createdAt: "asc" } }),
    db.announcement.findMany({ orderBy: { createdAt: "desc" }, include: { photos: true } }),
  ]);
  return (
    <>
      <h1>Family album</h1>
      <Saved sp={sp} />
      <p className="field__hint">Private announcements and photos are visible only to the people listed here (and admins), after they sign in with an emailed link. Nothing is published automatically.</p>

      <div className="card">
        <h2>Announcements</h2>
        {announcements.length === 0 && <p>No announcements yet.</p>}
        {announcements.map((a) => (
          <div key={a.id} style={{ borderBottom: "1px solid var(--color-border)", padding: "0.75rem 0" }}>
            <strong>{a.title}</strong> {a.publishedAt ? <span className="pill pill--ok">Published</span> : <span className="pill pill--warn">Draft</span>}
            <p style={{ whiteSpace: "pre-line", margin: "0.4rem 0" }}>{a.body}</p>
            {a.photos.length > 0 && (
              <div className="photo-grid" style={{ gridTemplateColumns: "repeat(auto-fill, 80px)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {a.photos.map((p) => <img key={p.mediaId} src={mediaUrl(p.mediaId)} alt="" />)}
              </div>
            )}
            <div className="row" style={{ marginTop: "0.5rem" }}>
              <form action={publishAnnouncementAction} className="form" style={{ flex: "0 1 auto" }}>
                <input type="hidden" name="id" value={a.id} />
                {a.publishedAt ? (
                  <button className="btn btn--secondary" type="submit">Unpublish</button>
                ) : (
                  <>
                    <input type="hidden" name="publish" value="true" />
                    <Toggle name="notify" label="Email confirmed family-update subscribers a link" defaultChecked={false} />
                    <button className="btn btn--primary" type="submit">Publish to family album</button>
                  </>
                )}
              </form>
              <form action={deleteAnnouncementAction} style={{ flex: "0 1 auto" }}>
                <input type="hidden" name="id" value={a.id} />
                <button className="btn btn--ghost" type="submit">Delete</button>
              </form>
            </div>
          </div>
        ))}
      </div>

      <form action={createAnnouncementAction} className="card form">
        <h2>New announcement (saved as a draft)</h2>
        <Field label="Title"><input className="input" name="title" required /></Field>
        <Field label="Message"><textarea className="textarea" name="body" rows={4} required /></Field>
        <Field label="Photos" hint="Private. JPEG, PNG or WebP up to 4 MB each."><input className="input" type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/gif" multiple /></Field>
        <button className="btn btn--primary" type="submit">Save draft</button>
      </form>

      <div className="card">
        <h2>Family members with album access ({members.length})</h2>
        <div className="table-wrap">
          <table className="table">
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>{m.name ?? "–"}</td><td>{m.email}</td>
                  <td><form action={removeFamilyMemberAction}><input type="hidden" name="id" value={m.id} /><button className="btn btn--ghost" type="submit">Remove access</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form action={addFamilyMemberAction} className="row" style={{ marginTop: "1rem" }}>
          <Field label="Name"><input className="input" name="name" /></Field>
          <Field label="Email"><input className="input" name="email" type="email" required /></Field>
          <button className="btn btn--secondary" type="submit" style={{ flex: "0 0 auto" }}>Give access</button>
        </form>
      </div>
    </>
  );
}
