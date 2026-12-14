import Link from "next/link";
import { BackIcon } from "./icons";

export function PageShell({ title, subtitle, children, wide }: { title: string; subtitle?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <main id="main" className={wide ? "page page--wide" : "page"}>
      <Link href="/" className="back-link"><BackIcon /> Home</Link>
      <header className="page-header">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </header>
      {children}
    </main>
  );
}
