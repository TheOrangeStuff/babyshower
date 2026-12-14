export function Saved({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  if (sp.error) {
    const msg = typeof sp.error === "string" && sp.error.length > 12 ? sp.error : "Please check the form and try again.";
    return <div role="alert" className="form-message form-message--error" style={{ marginBottom: "1rem" }}>{msg}</div>;
  }
  if (sp.saved || sp.notified) {
    return (
      <div role="status" className="form-message form-message--success" style={{ marginBottom: "1rem" }}>
        {sp.notified ? `Emailed ${sp.notified} people.` : "Saved."}
      </div>
    );
  }
  return null;
}

export function Toggle({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked: boolean; hint?: string }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>{label}{hint && <span className="field__hint" style={{ display: "block" }}>{hint}</span>}</span>
    </label>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
