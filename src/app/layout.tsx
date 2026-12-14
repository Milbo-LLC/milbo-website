import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Milbo LLC — North Star & Moola",
  description: "An independent studio in Salem, Massachusetts. We make North Star, a friend-finding compass, and Moola, a net worth tracker.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
