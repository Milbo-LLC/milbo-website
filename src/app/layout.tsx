import type { Metadata } from "next";
import { Header, Footer } from "@/components/site";

import "./globals.css";
const title = "Milbo — Independent Design & Engineering Studio";
const description =
  "Milbo designs, builds, and supports its own products in Salem, Massachusetts. Explore Moola, Chimebar, and our open-source work.";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.milbo.co"),
  title: { default: title, template: "%s | Milbo" },
  description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Milbo",
    title,
    description,
    images: [
      { url: "/milbo-social.png", width: 1200, height: 630, alt: title },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/milbo-social.png"],
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
