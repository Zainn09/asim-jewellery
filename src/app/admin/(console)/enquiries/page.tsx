import { loadStore } from "@/lib/db";
import { updateEnquiryStatus } from "@/lib/admin/actions";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const store = await loadStore();

  return (
    <div>
      <div className="mb-6">
        <p className="eyebrow mb-2 text-[var(--accent)]">Client care</p>
        <h1 className="display-lg">Enquiries</h1>
        <p className="mt-2 text-[0.84rem] text-[var(--muted)]">
          {store.enquiries.filter((enquiry) => enquiry.status === "NEW").length} new · {store.enquiries.length} total
        </p>
      </div>

      {store.enquiries.length === 0 ? (
        <div className="border py-16 text-center" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
          <p className="text-[0.86rem] text-[var(--muted)]">No enquiries yet. Messages sent from the contact form appear here.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {store.enquiries.map((enquiry) => (
            <li key={enquiry.id} className="border p-4" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[0.84rem] font-medium">{enquiry.subject}</p>
                  <p className="mt-0.5 text-[0.72rem] text-[var(--muted)]">
                    {enquiry.name} · <a href={`mailto:${enquiry.email}`} className="hover:text-[var(--accent)]">{enquiry.email}</a> · {formatDate(enquiry.createdAt)}
                    {enquiry.orderRef ? ` · ${enquiry.orderRef}` : ""}
                  </p>
                </div>
                <form action={updateEnquiryStatus} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={enquiry.id} />
                  <select name="status" defaultValue={enquiry.status} className="field max-w-[140px] py-1.5 text-[0.76rem]">
                    <option value="NEW">New</option>
                    <option value="REPLIED">Replied</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                  <button type="submit" className="btn btn-ghost btn-sm">Update</button>
                </form>
              </div>
              <p className="mt-3 whitespace-pre-line border-l pl-3 text-[0.8rem] leading-relaxed text-[var(--ink-soft)]" style={{ borderColor: "var(--line-strong)" }}>
                {enquiry.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
