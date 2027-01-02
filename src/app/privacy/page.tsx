import { ExternalLink } from "@/components/site";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Website privacy",
  "How milbo.co handles visits, interactive samples, and email requests.",
  "/privacy",
);
export default function Privacy() {
  return (
    <main id="main" className="wrap info">
      <h1>
        Website privacy<span>.</span>
      </h1>
      <p>
        This notice covers milbo.co. Milbo makes Moola and Chimebar. Each
        product has its own privacy policy.
      </p>
      <h2>Browsing this site</h2>
      <p>
        Our host, Vercel, receives technical information such as your IP
        address, the page requested, and your browser type to deliver and
        protect this site. See{" "}
        <ExternalLink href="https://vercel.com/legal/privacy-policy">
          Vercel’s privacy policy
        </ExternalLink>
        .
      </p>
      <p>
        The interactive samples run in your browser with fictional data. They
        have no connection to your financial accounts, files, or coding
        sessions. This site sets no advertising cookies.
      </p>
      <h2>Contacting us</h2>
      <p>
        The contact form prepares a draft in your email app. You decide when to
        send it. If you send a message, we use your address and the details you
        provide to respond. Please keep passwords, access tokens, and financial
        details out of email.
      </p>
      <h2>Product policies</h2>
      <p>
        Other sites have their own policies. Read the privacy notices for{" "}
        <ExternalLink href="https://moola.so/privacy">Moola</ExternalLink> and{" "}
        <ExternalLink href="https://chimebar.com/privacy.html">
          Chimebar
        </ExternalLink>{" "}
        before using those products.
      </p>
      <p>
        For questions or requests about your information,{" "}
        <a href="mailto:noah@milbo.co?subject=Milbo%20privacy">email Milbo</a>.
      </p>
    </main>
  );
}
