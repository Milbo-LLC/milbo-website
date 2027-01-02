import Link from "next/link";
import {
  ProductsIcon,
  AboutIcon,
  UpdatesIcon,
  SupportIcon,
  LetterIcon,
} from "./nav-icons";
import { Brand } from "./brand";
import { ArrowUpRight } from "lucide-react";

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

export function Header() {
  return (
    <header id="top">
      <a className="skip" href="#main">
        skip to content
      </a>
      <div className="wrap masthead">
        <Brand />
        <nav aria-label="Main">
          <Link href="/#products">
            <ProductsIcon />
            products
          </Link>
          <Link href="/#about">
            <AboutIcon />
            about
          </Link>
          <Link href="/#updates">
            <UpdatesIcon />
            updates
          </Link>
          <a href="/support">
            <SupportIcon />
            support
          </a>
        </nav>
        <Link className="pill" href="/contact">
          get in touch <LetterIcon />
        </Link>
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
          <p>© {new Date().getFullYear()} milbo</p>
          <p>salem, massachusetts</p>
        </div>
        <div>
          <h3>moola</h3>
          <ExternalLink href="https://moola.so/demo">demo</ExternalLink>
          <ExternalLink href="https://moola.so/support">support</ExternalLink>
          <ExternalLink href="https://moola.so/privacy">privacy</ExternalLink>
          <ExternalLink href="https://moola.so/terms">terms</ExternalLink>
        </div>
        <div>
          <h3>chimebar</h3>
          <ExternalLink href="https://chimebar.com/setup.html">
            setup guide
          </ExternalLink>
          <ExternalLink href="https://github.com/Milbo-LLC/chimebar">
            GitHub
          </ExternalLink>
          <ExternalLink href="https://chimebar.com/support.html">
            support
          </ExternalLink>
          <ExternalLink href="https://chimebar.com/privacy.html">
            privacy
          </ExternalLink>
        </div>
        <div>
          <h3>milbo</h3>
          <Link href="/#updates">updates</Link>
          <a href="/privacy">site privacy</a>
          <a href="/security">security</a>
          <a id="contact" href="/contact">
            contact
          </a>
          <ExternalLink href="https://github.com/Milbo-LLC">
            GitHub
          </ExternalLink>
        </div>
      </div>
    </footer>
  );
}
