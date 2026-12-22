import Link from "next/link";

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-50 border-b"
      style={{
        background: "rgba(9,9,11,0.95)",
        borderColor: "var(--border)",
        backdropFilter: "blur(8px)",
      }}
    >
      <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link
          href="/"
          className="font-display font-bold text-lg tracking-tight flex items-center gap-2"
          style={{ color: "var(--text-primary)", textDecoration: "none" }}
        >
          <img
            src="/logo.png"
            alt="HomeBuyCheck logo"
            style={{ height: "28px", width: "auto" }}
          />
          <span className="text-gradient-1">homebuy</span>check.com
        </Link>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          28/36 DTI Rule
        </span>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t" style={{ borderColor: "var(--border)" }}>
      <div
        className="max-w-2xl mx-auto px-4 py-8 text-sm"
        style={{ color: "var(--text-muted)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p>
            Based on the 28/36 DTI rule.{" "}
            <Link
              href="/methodology"
              style={{ color: "var(--amber-500)", textDecoration: "none" }}
            >
              Methodology
            </Link>
          </p>
          <a
            href="https://calcmoney.io/calculators/home-affordability"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--amber-500)", textDecoration: "none" }}
          >
            Home affordability tools at CalcMoney
          </a>
        </div>
        <p className="mt-3 text-xs">
          Estimates only. Actual affordability depends on credit, lender rules,
          local taxes, insurance, and HOA or common charges. Copyright{" "}
          {new Date().getFullYear()} homebuycheck.com
          {" · "}
          <Link
            href="/privacy"
            style={{ color: "var(--amber-500)", textDecoration: "none" }}
          >
            Privacy
          </Link>
        </p>
      </div>
    </footer>
  );
}
