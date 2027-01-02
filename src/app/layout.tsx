import type { Metadata } from "next";
import { Header, Footer } from "@/components/site";

import "./globals.css";
const title = "milbo — push our buttons.";
const description =
  "milbo is an independent design and engineering company in salem, massachusetts. we make things we wish existed. sometimes it’s an app. sometimes it’s a circuit board.";
export const metadata: Metadata = {
  metadataBase: new URL("https://www.milbo.co"),
  title: { default: title, template: "%s | milbo" },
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
