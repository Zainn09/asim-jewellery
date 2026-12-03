"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";

export function NewsletterForm({
  source = "footer",
  variant = "footer",
}: {
  source?: string;
  variant?: "footer" | "section";
}) {
  const { t, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setStatus("done");
      setMessage(data.message ?? "You’re on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("We couldn’t reach the studio. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div
        className={cn("flex items-start gap-3 border p-4", variant === "section" ? "" : "")}
        style={{ borderColor: "var(--accent)", background: "var(--accent-soft)" }}
        role="status"
      >
        <Check className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" strokeWidth={2} />
        <div>
          <p className="text-[0.85rem] font-medium">{message}</p>
          <p className="mt-1 text-[0.75rem] leading-relaxed text-[var(--muted)]">
            Unsubscribe any time from the footer of any note we send.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full" noValidate>
      {variant === "footer" && (
        <>
          <p className="eyebrow mb-3 text-[var(--accent)]">
            {locale === "ar" ? "رسالة الاستوديو" : "The Studio Letter"}
          </p>
          <p className="mb-4 max-w-[42ch] font-[family-name:var(--font-display)] text-[1.5rem] leading-[1.2]">
            {t("newsletter.title")}
          </p>
        </>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-${source}`} className="sr-only">
          {t("newsletter.placeholder")}
        </label>
        <input
          id={`newsletter-${source}`}
          type="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder={t("newsletter.placeholder")}
          className="field flex-1"
          aria-describedby={`newsletter-help-${source}`}
          aria-invalid={status === "error"}
          autoComplete="email"
        />
        <button type="submit" className="btn btn-solid shrink-0" disabled={status === "loading"}>
          {status === "loading" ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              {locale === "ar" ? "جارٍ الاشتراك" : "Joining"}
            </>
          ) : (
            <>
              {t("newsletter.submit")}
              <ArrowRight className="size-3.5 strokeWidth={1.6} rtl:rotate-180" />
            </>
          )}
        </button>
      </div>
      <p id={`newsletter-help-${source}`} className="mt-2.5 text-[0.68rem] leading-relaxed text-[var(--muted)]">
        {locale === "ar" ? "بالاشتراك أنت توافقين على استلام ملاحظات الاستوديو من حين لآخر. اقرئي " : "By subscribing you agree to receive occasional studio notes. Read our "}
        <a href="/pages/privacy-policy" className="underline decoration-[var(--line-strong)] underline-offset-2 hover:text-[var(--accent)]">
          {locale === "ar" ? "سياسة الخصوصية" : "privacy policy"}
        </a>
        {locale === "ar" ? "." : "."}
      </p>
      {status === "error" && (
        <p className="mt-2 text-[0.72rem]" role="alert" style={{ color: "#b45b52" }}>
          {message}
        </p>
      )}
    </form>
  );
}
