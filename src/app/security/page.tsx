import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Security",
  "How to privately report a security issue with Milbo, Moola, or Chimebar.",
  "/security",
);
export default function Security() {
  return (
    <main id="main" className="wrap info">
      <h1>
        Report a security issue<span>.</span>
      </h1>
      <p>
        If you spot a vulnerability in Milbo, Moola, or Chimebar, please report
        it privately so we can investigate.
      </p>
      <h2>What to include</h2>
      <p>
        Tell us which product and version you used, what happened, and how to
        reproduce the issue with sample data. Describe the potential impact and
        remove private details from screenshots or logs.
      </p>
      <p>
        Please avoid accessing other people’s information or disrupting the
        service. Never send passwords, API keys, or financial records. Give us
        time to address the issue before sharing details publicly.
      </p>
      <a
        className="pill"
        href="mailto:noah@milbo.co?subject=Private%20security%20report"
      >
        Email a private report
      </a>
      <p>
        For other questions, visit <a href="/support">product support</a>.
      </p>
    </main>
  );
}
