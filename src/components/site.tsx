import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Contact } from "./contact";

export function ExternalLink({
  href,
  action,
  className,
  children,
}: {
  href: string;
  action?: "website" | "demo" | "source" | "download";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className={className}
      data-action={action}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children} <ArrowUpRight size={16} aria-hidden />
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function Brand() {
  return (
    <Link className="brand" href="/#top" aria-label="Milbo home">
      <Image src="/logo.svg" alt="" width={40} height={31} />
      milbo
    </Link>
  );
}

export function Header() {
  return (
    <header id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="wrap masthead">
        <Brand />
        <nav aria-label="Main">
          <Link href="/#products">Products</Link>
          <Link href="/#studio">Studio</Link>
          <Link href="/#labs">Labs</Link>
          <a href="/support">Support</a>
        </nav>
        <Contact />
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer id="support">
      <div className="wrap links">
        <div>
          <Brand />
          <p>© {new Date().getFullYear()} Milbo</p>
          <p>Salem, Massachusetts</p>
        </div>
        <div>
          <h3>Moola</h3>
          <ExternalLink href="https://moola.so/demo">Demo</ExternalLink>
          <ExternalLink href="https://moola.so/support">Support</ExternalLink>
          <ExternalLink href="https://moola.so/privacy">Privacy</ExternalLink>
          <ExternalLink href="https://moola.so/terms">Terms</ExternalLink>
        </div>
        <div>
          <h3>Chimebar</h3>
          <ExternalLink href="https://chimebar.com/setup.html">
            Setup guide
          </ExternalLink>
          <ExternalLink href="https://github.com/Milbo-LLC/chimebar">
            GitHub
          </ExternalLink>
          <ExternalLink href="https://chimebar.com/support.html">
            Support
          </ExternalLink>
          <ExternalLink href="https://chimebar.com/privacy.html">
            Privacy
          </ExternalLink>
        </div>
        <div>
          <h3>Milbo</h3>
          <Link href="/#updates">Updates</Link>
          <a href="/privacy">Site privacy</a>
          <a href="/security">Security</a>
          <a id="contact" href="/contact">
            Contact
          </a>
          <ExternalLink href="https://github.com/Milbo-LLC">
            GitHub
          </ExternalLink>
        </div>
      </div>
    </footer>
  );
}
