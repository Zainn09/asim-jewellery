import { loadStore, storeInfo } from "@/lib/db";
import { saveSettings } from "@/lib/admin/actions";
import { Notice } from "@/components/admin/notice";

export const dynamic = "force-dynamic";

const FIELDS = [
  { key: "store.name", label: "Studio name" },
  { key: "store.email", label: "Studio email" },
  { key: "store.phone", label: "Studio phone (displayed only when set)" },
  { key: "store.instagram", label: "Instagram URL" },
  { key: "store.currency", label: "Currency code" },
  { key: "store.freeShippingThreshold", label: "Free shipping above (PKR)" },
  { key: "store.shippingFlat", label: "Flat delivery charge (baisa)" },
  { key: "store.city", label: "City" },
  { key: "store.country", label: "Country" },
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const store = await loadStore();
  const info = await storeInfo();
  const map = Object.fromEntries(store.settings.map((setting) => [setting.key, setting.value]));

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Configuration</p>
        <h1 className="display-lg">Store settings</h1>
        <p className="mt-2 max-w-[60ch] text-[0.84rem] leading-relaxed text-[var(--muted)]">
          These values are used across the storefront — contact details, shipping thresholds and the shipping charge
          applied at checkout.
        </p>
      </div>

      {saved && <Notice tone="success">Settings saved.</Notice>}

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <form action={saveSettings} className="border p-4 sm:p-5" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <label key={field.key} className="block">
                <span className="field-label">{field.label}</span>
                <input name={`setting.${field.key}`} defaultValue={map[field.key] ?? ""} className="field" />
              </label>
            ))}
          </div>
          <button type="submit" className="btn btn-solid btn-sm mt-4">Save settings</button>
        </form>

        <aside className="space-y-4">
          <div className="border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="eyebrow mb-2">Storage</p>
            <p className="text-[0.84rem]">{info.description}</p>
            <dl className="mt-3 space-y-1.5 text-[0.76rem] text-[var(--muted)]">
              <div className="flex justify-between">
                <dt>Driver</dt>
                <dd>{info.kind}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Products</dt>
                <dd>{store.products.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Orders</dt>
                <dd>{store.orders.length}</dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-[var(--muted)]">
              Switch driver with <code>DB_DRIVER</code> in <code>.env</code> — file, pg or mongo. See the README for the
              PostgreSQL and MongoDB setup steps.
            </p>
          </div>
          <div className="border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="eyebrow mb-2">Team</p>
            <ul className="space-y-2">
              {store.admins.map((admin) => (
                <li key={admin.id} className="flex items-center justify-between text-[0.8rem]">
                  <span>{admin.name}</span>
                  <span className="text-[0.66rem] uppercase tracking-[0.12em] text-[var(--muted)]">{admin.role.toLowerCase()}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-[var(--muted)]">
              Manage admin accounts with <code>npm run db:add-admin</code> — see the README.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
