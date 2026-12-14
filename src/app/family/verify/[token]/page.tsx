import { PageShell } from "@/components/page-shell";
import { VerifyButton } from "./verify-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in", referrer: "no-referrer" };

/** Sign-in needs a button press, so email link scanners can't use up the one-time link. */
export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <PageShell title="Family album" subtitle="Almost there">
      <div className="card">
        <VerifyButton token={token} />
      </div>
    </PageShell>
  );
}
