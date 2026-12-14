import { Field, Saved, type SearchParams } from "@/components/admin";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { addRegistryLinkAction, deleteRegistryLinkAction } from "@/modules/registry/admin-actions";

export const metadata = { title: "Registry" };

export default async function RegistryAdminPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const sp = await searchParams;
  const links = await db.registryLink.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <h1>Gift registry</h1>
      <Saved sp={sp} />
      <p className="field__hint">Show or hide the registry for each mode under Homepage settings.</p>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Order</th><th>Label</th><th>Link</th><th></th></tr></thead>
          <tbody>
            {links.map((l) => (
              <tr key={l.id}>
                <td>{l.sortOrder}</td>
                <td>{l.label}{l.note && <div className="field__hint">{l.note}</div>}</td>
                <td style={{ wordBreak: "break-all" }}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.url}</a></td>
                <td><form action={deleteRegistryLinkAction}><input type="hidden" name="id" value={l.id} /><button className="btn btn--ghost" type="submit">Remove</button></form></td>
              </tr>
            ))}
            {links.length === 0 && <tr><td colSpan={4}>No registry links yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <form action={addRegistryLinkAction} className="card form">
        <h2>Add a registry</h2>
        <div className="row">
          <Field label="Label"><input className="input" name="label" placeholder="e.g. Babylist" required /></Field>
          <Field label="Order"><input className="input" name="sortOrder" type="number" defaultValue={links.length} /></Field>
        </div>
        <Field label="Link" hint="Must start with https://"><input className="input" name="url" type="url" required /></Field>
        <Field label="Note"><input className="input" name="note" placeholder="Optional" /></Field>
        <button className="btn btn--primary" type="submit">Add link</button>
      </form>
    </>
  );
}
