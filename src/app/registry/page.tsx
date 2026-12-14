import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/icons";
import { PageShell } from "@/components/page-shell";
import { db } from "@/lib/db";
import { getHomepageConfig, getSiteSettings } from "@/modules/site/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gift Registry" };

export default async function RegistryPage() {
  const site = await getSiteSettings();
  if (!(await getHomepageConfig(site.activeMode)).showRegistry) notFound();
  const links = await db.registryLink.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <PageShell title="Gift Registry" subtitle="A few little wishes">
      {links.length === 0 ? (
        <p className="notice">Registry links will be shared here soon.</p>
      ) : (
        <ul className="link-list">
          {links.map((l) => (
            <li key={l.id}>
              <a className="card" href={l.url} target="_blank" rel="noopener noreferrer">
                <span>
                  <span className="link-list__label">{l.label}</span>
                  {l.note && <span className="field__hint" style={{ display: "block" }}>{l.note}</span>}
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </span>
                <ArrowIcon />
              </a>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
