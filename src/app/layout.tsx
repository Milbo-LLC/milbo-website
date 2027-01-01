import type { Metadata } from "next";
import "./globals.css";

const title = "Milbo — Product Design & Engineering";
const description =
  "Milbo is an independent software studio in Salem, Massachusetts. We design, build, and support our own products, starting with Moola and Chimebar.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.milbo.co"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Milbo",
    title,
    description,
    url: "/",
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
      <body>{children}</body>
    </html>
  );
}
