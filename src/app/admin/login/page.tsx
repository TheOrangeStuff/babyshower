import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/session";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" className="admin" style={{ maxWidth: 420 }}>
      <h1>Admin sign in</h1>
      <div className="card"><LoginForm /></div>
    </main>
  );
}
