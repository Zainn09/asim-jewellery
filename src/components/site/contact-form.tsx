"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

/**
 * Studio enquiry form. Writes to the store (visible in the console) with a
 * honeypot field for spam and full server-side validation.
 */
export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: defaultSubject,
    orderRef: "",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [field, setField] = useState<string | null>(null);

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setField(null);
    if (status === "error") setStatus("idle");
  };

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { message?: string; error?: string; field?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "We could not send that. Please try again.");
        setField(data.field ?? null);
        return;
      }
      setStatus("done");
      setMessage(data.message ?? "Thank you — the studio will reply shortly.");
    } catch {
      setStatus("error");
      setMessage("We could not reach the studio. Check your connection and try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="border p-8 text-center" style={{ borderColor: "var(--accent)", background: "var(--accent-soft)" }} role="status">
        <Check className="mx-auto size-7 text-[var(--accent)]" strokeWidth={1.4} />
        <p className="mt-4 font-[family-name:var(--font-display)] text-2xl">Your note is with the studio.</p>
        <p className="mx-auto mt-2 max-w-[38ch] text-[0.86rem] leading-relaxed text-[var(--muted)]">{message}</p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setForm({ name: "", email: "", subject: "", orderRef: "", message: "", website: "" });
          }}
          className="link-line mt-6 text-[0.64rem] text-[var(--accent)]"
        >
          Write another message
        </button>
      </div>
    );
  }

  const style = (name: string) => (field === name ? { borderColor: "#b45b52" } : undefined);

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Your name
          </label>
          <input
            id="contact-name"
            required
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            className="field"
            style={style("name")}
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            className="field"
            style={style("email")}
            autoComplete="email"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-subject" className="field-label">
            Subject
          </label>
          <input
            id="contact-subject"
            required
            value={form.subject}
            onChange={(event) => update("subject", event.target.value)}
            className="field"
            style={style("subject")}
            placeholder="Bridal enquiry, sizing, servicing…"
          />
        </div>
        <div>
          <label htmlFor="contact-order" className="field-label">
            Order number (optional)
          </label>
          <input
            id="contact-order"
            value={form.orderRef}
            onChange={(event) => update("orderRef", event.target.value)}
            className="field"
            placeholder="AJS-…"
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="field-label">
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={6}
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          className="field resize-none"
          style={style("message")}
          placeholder="Tell us what you are looking for, the date it is needed by, and anything else that helps."
        />
      </div>

      {/* honeypot */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update("website", event.target.value)}
        />
      </div>

      {status === "error" && (
        <p role="alert" className="text-[0.8rem]" style={{ color: "#b45b52" }}>
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-solid" disabled={status === "loading"}>
          {status === "loading" ? <Loader2 className="size-3.5 animate-spin" /> : null}
          {status === "loading" ? "Sending" : "Send message"}
          {status !== "loading" && <ArrowRight className="size-3.5" />}
        </button>
        <p className="text-[0.66rem] leading-relaxed text-[var(--muted)]">
          Replies come from a person at the bench, usually within one working day.
        </p>
      </div>
    </form>
  );
}
