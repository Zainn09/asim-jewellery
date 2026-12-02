import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { storeInfo } from "@/lib/db";
import { ConsoleShell } from "@/components/admin/console-shell";

export const metadata: Metadata = {
  title: { default: "Studio console", template: "%s · Studio console" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const info = await storeInfo();

  return (
    <ConsoleShell
      admin={{ name: session.admin.name, email: session.admin.email, role: session.admin.role }}
      storage={{ kind: info.kind, description: info.description }}
    >
      {children}
    </ConsoleShell>
  );
}
