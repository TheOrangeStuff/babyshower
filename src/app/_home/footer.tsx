export function SiteFooter({ parents }: { parents: string }) {
  return (
    <footer className="site-footer">
      <p>With love, {parents}</p>
    </footer>
  );
}
