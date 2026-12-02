/** Inline status message used across console pages. */
export function Notice({ children, tone = "success" }: { children: React.ReactNode; tone?: "success" | "error" }) {
  return (
    <p
      role="status"
      className="mb-4 border px-4 py-2.5 text-[0.8rem]"
      style={{
        borderColor: tone === "success" ? "var(--accent)" : "#b45b52",
        color: tone === "success" ? "var(--accent)" : "#b45b52",
        background: "var(--bg)",
      }}
    >
      {children}
    </p>
  );
}
