import { pageMetadata } from "@/lib/metadata";
import { ArrowRight } from "lucide-react";
export const metadata = pageMetadata(
  "Support",
  "Find help with Moola or Chimebar, or contact the Milbo studio.",
  "/support",
);
export default function Support() {
  return (
    <main id="main" className="wrap info">
      <h1>
        Product support<span>.</span>
      </h1>
      <p>
        Choose a product to find setup guides, customer support, and release
        notes.
      </p>
      <div className="support-grid">
        <a href="/products/moola" className="moola">
          Moola <ArrowRight />
        </a>
        <a href="/products/chimebar" className="chimebar">
          Chimebar <ArrowRight />
        </a>
      </div>
      <p>
        Something else? <a href="/contact">Contact Milbo</a> or{" "}
        <a href="/security">report a security issue</a>.
      </p>
    </main>
  );
}
