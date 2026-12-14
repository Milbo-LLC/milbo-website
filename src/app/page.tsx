import { ProductNav } from "@/components/product-nav";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CompassViewer } from "@/components/compass-viewer";
import { MoolaPreview } from "@/components/moola-preview";

export default function Home() {
  return (
    <>
      <header className="masthead">
        <div className="content-width">
          <a href="#north-star" className="wordmark" aria-label="Milbo home">
            <Image src="/logo.svg" width={40} height={40} alt="" />
            <span>milbo</span>
          </a>
          <ProductNav />
        </div>
      </header>
      <main>
        <CompassViewer />
        <MoolaPreview />
      </main>
      <footer className="content-width">
        <span className="signature">
          <Image src="/logo.svg" width={28} height={28} alt="" />©{" "}
          {new Date().getFullYear()} Milbo LLC
        </span>
        <span>Salem, MA</span>
        <a href="mailto:hello@milbo.co">
          hello@milbo.co <ArrowUpRight size={16} aria-hidden />
        </a>
      </footer>
    </>
  );
}
