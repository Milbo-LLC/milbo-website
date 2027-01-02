import { ContactForm } from "@/components/contact";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Contact",
  "send a note to milbo.",
  "/contact",
);

export default function ContactPage() {
  return (
    <main id="main" className="wrap contact-page">
      <div className="contact-heading">
        <h1>
          say hello<span>.</span>
        </h1>
        <p>your note goes straight to milbo.</p>
      </div>
      <ContactForm />
    </main>
  );
}
