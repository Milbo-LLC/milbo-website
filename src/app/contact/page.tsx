import { ContactOptions } from "@/components/contact";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Contact",
  "Get in touch with the team at Milbo.",
  "/contact",
);
export default function ContactPage() {
  return (
    <main id="main" className="wrap info">
      <h1>
        Contact Milbo<span>.</span>
      </h1>
      <ContactOptions />
    </main>
  );
}
