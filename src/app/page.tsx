import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Balance } from "@/components/balance";
import { Keys } from "@/components/keys";

const email = "noah@milbo.co";
const arrow = <ArrowUpRight size={17} strokeWidth={2} aria-hidden />;

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children} {arrow}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Milbo home">
      <Image src="/logo.svg" alt="" width={40} height={31} />
      milbo
    </a>
  );
}

export default function Home() {
  return (
    <div id="top">
      <a className="skip" href="#products">
        Skip to products
      </a>
      <header>
        <div className="wrap masthead">
          <Brand />
          <nav aria-label="Main">
            <a href="#products">Products</a>
            <a href="#studio">Studio</a>
            <a href="#support">Support</a>
          </nav>
          <a className="pill" href="#contact">
            Get in touch {arrow}
          </a>
        </div>
      </header>
      <main className="wrap">
        <section className="intro" aria-labelledby="headline">
          <div>
            <h1 id="headline">
              Product design
              <br />
              &amp; engineering<span>.</span>
            </h1>
            <p>
              Milbo is an independent software studio in Salem, Massachusetts.
              Our first two products are <a href="#moola">Moola</a> and{" "}
              <a href="#chimebar">Chimebar</a>.
            </p>
          </div>
          <Keys />
        </section>

        <section id="products" aria-label="Products">
          <article className="moola" id="moola">
            <div className="title">
              <Image src="/moola.svg" width={44} height={44} alt="" />
              <h2>Moola</h2>
            </div>
            <p>
              Connect your accounts to see what you own, what you owe, and how
              your net worth changes over time.
            </p>
            <div className="actions">
              <ExternalLink className="pill" href="https://moola.so/">
                Visit Moola
              </ExternalLink>
              <ExternalLink className="text-link" href="https://moola.so/demo">
                Try the demo
              </ExternalLink>
            </div>
            <div className="stage">
              <Balance />
            </div>
          </article>

          <article className="chimebar" id="chimebar">
            <div className="title">
              <Image src="/chimebar.svg" width={44} height={44} alt="" />
              <h2>Chimebar</h2>
              <span className="beta">macOS 14+</span>
            </div>
            <p>
              Follow Codex, Claude Code, and T3 Code from your Mac menu bar. Get
              an alert when an agent needs your input.
            </p>
            <div className="actions">
              <ExternalLink className="pill" href="https://chimebar.com/">
                Visit Chimebar
              </ExternalLink>
              <ExternalLink
                className="text-link"
                href="https://chimebar.com/setup.html"
              >
                Beta setup
              </ExternalLink>
            </div>
            <div className="stage">
              <Image
                className="preview"
                src="/chimebar-dashboard.png"
                width={784}
                height={870}
                alt="Chimebar demo showing one agent waiting for input and two agents running across two Macs."
              />
            </div>
          </article>
        </section>

        <section className="studio" id="studio" aria-labelledby="about">
          <h2 id="about">
            The studio<span>.</span>
          </h2>
          <div>
            <p>
              We take our own products from the first sketch to launch. We
              handle support in-house, so what we learn from customers shapes
              the next release.
            </p>
            <p id="contact">
              <a className="text-link" href={`mailto:${email}`}>
                Contact Milbo {arrow}
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer id="support" aria-label="Product support and policies">
        <div className="wrap links">
          <div>
            <Brand />
            <p>© {new Date().getFullYear()} Milbo</p>
          </div>
          <div>
            <h3>Moola</h3>
            <ExternalLink href="https://moola.so/support">Support</ExternalLink>
            <ExternalLink href="https://moola.so/privacy">Privacy</ExternalLink>
            <ExternalLink href="https://moola.so/terms">Terms</ExternalLink>
          </div>
          <div>
            <h3>Chimebar</h3>
            <ExternalLink href="https://chimebar.com/support.html">
              Support
            </ExternalLink>
            <ExternalLink href="https://chimebar.com/privacy.html">
              Privacy
            </ExternalLink>
          </div>
          <div>
            <h3>Contact</h3>
            <a href={`mailto:${email}`}>Email the studio {arrow}</a>
            <p>Salem, Massachusetts</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
