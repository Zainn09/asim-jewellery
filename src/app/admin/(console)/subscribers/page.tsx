import { loadStore } from "@/lib/db";
import { deleteSubscriber } from "@/lib/admin/actions";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 text-[var(--accent)]">Marketing</p>
          <h1 className="display-lg">Subscribers</h1>
          <p className="mt-2 text-[0.84rem] text-[var(--muted)]">{store.subscribers.length} on the studio letter</p>
        </div>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(["email,source,subscribedAt", ...store.subscribers.map((s) => `${s.email},${s.source},${s.subscribedAt}`)].join("\n"))}`}
          download="asim-subscribers.csv"
          className="btn btn-ghost btn-sm"
        >
          Export CSV
        </a>
      </div>

      <div className="overflow-x-auto border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
        <table className="w-full min-w-[520px] text-left text-[0.82rem]">
          <thead>
            <tr className="border-b text-[0.58rem] uppercase tracking-[0.16em] text-[var(--muted)]" style={{ borderColor: "var(--line)" }}>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {store.subscribers.map((subscriber) => (
              <tr key={subscriber.id} className="border-b last:border-0" style={{ borderColor: "var(--line)" }}>
                <td className="px-4 py-3">{subscriber.email}</td>
                <td className="px-4 py-3 text-[0.74rem] text-[var(--muted)]">{subscriber.source}</td>
                <td className="px-4 py-3 text-[0.74rem] text-[var(--muted)]">{formatDate(subscriber.subscribedAt)}</td>
                <td className="px-4 py-3 text-right">
                  <form action={deleteSubscriber}>
                    <input type="hidden" name="id" value={subscriber.id} />
                    <button type="submit" className="text-[0.62rem] uppercase tracking-[0.12em] text-[#b45b52] hover:underline">
                      Remove
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {store.subscribers.length === 0 && (
          <p className="px-4 py-12 text-center text-[0.84rem] text-[var(--muted)]">No subscribers yet.</p>
        )}
      </div>
    </div>
  );
}
