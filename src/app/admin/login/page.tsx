import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Monogram } from "@/components/brand/marks";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Studio console — sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <div className="relative hidden overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/hero-atelier.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, rgba(10,9,8,0.9), rgba(10,9,8,0.45))" }} />
        <div className="relative flex h-full flex-col justify-between p-12 text-[#f5f0e6]">
          <div className="flex items-center gap-3">
            <Monogram className="size-9 text-[#d6b779]" />
            <div>
              <p className="font-[family-name:var(--font-display)] text-lg tracking-[0.4em]">ASIM</p>
              <p className="text-[0.5rem] uppercase tracking-[0.32em] opacity-70">Jewellery Studio</p>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4 text-[#d6b779]">Studio console</p>
            <p className="max-w-[24ch] font-[family-name:var(--font-display)] text-[2.4rem] leading-[1.06]">
              Catalogue, orders and content — kept where the work happens.
            </p>
            <p className="mt-5 max-w-[38ch] text-[0.84rem] leading-relaxed text-[#f5f0e6]/60">
              Every change here is written to the live store immediately. Access is limited to studio accounts.
            </p>
          </div>
          <p className="text-[0.62rem] uppercase tracking-[0.2em] opacity-50">Lahore · Pakistan</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16" style={{ background: "var(--bg)" }}>
        <div className="w-full max-w-sm">
          <div className="mb-9 lg:hidden">
            <Monogram className="size-10 text-[var(--accent)]" />
          </div>
          <p className="eyebrow mb-3 text-[var(--accent)]">Restricted</p>
          <h1 className="display-lg">Sign in to the console</h1>
          <p className="mt-3 text-[0.84rem] leading-relaxed text-[var(--muted)]">
            Studio accounts only. Sessions last seven days and are signed with the server secret.
          </p>
          <LoginForm />
          <p className="mt-8 text-[0.66rem] leading-relaxed text-[var(--muted)]">
            Forgotten the password? Ask the studio owner to reset the admin account in the store, or run{" "}
            <code className="px-1 py-0.5" style={{ background: "var(--surface)" }}>
              npm run db:reset-admin
            </code>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
