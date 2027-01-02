import { pageMetadata } from "@/lib/metadata";
import { ExternalLink } from "@/components/site";

export const metadata = pageMetadata(
  "support",
  "Get help with moola, chimebar, or a question for Milbo.",
  "/support",
);

export default function Support() {
  return (
    <main id="main" className="wrap info support">
      <h1>
        product support<span>.</span>
      </h1>
      <p>choose a product to open its help page.</p>
      <div className="support-grid">
        <ExternalLink href="https://moola.so/support" className="moola">
          <span>
            moola<small>accounts, bank connections, and financial data</small>
          </span>
        </ExternalLink>
        <ExternalLink
          href="https://chimebar.com/support.html"
          className="chimebar"
        >
          <span>
            chimebar<small>Mac setup, coding agents, and notifications</small>
          </span>
        </ExternalLink>
      </div>
      <p>
        need help with something else? <a href="/contact">get in touch</a> or{" "}
        <a href="/security">report a security issue</a>.
      </p>
    </main>
  );
}
