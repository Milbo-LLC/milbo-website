import { Engagement } from "@/components/engagement";
import Image from "next/image";
import { ArrowDown, Terminal } from "lucide-react";
import { Balance } from "@/components/balance";
import { AgentDemo } from "@/components/agent-demo";
import { Keys } from "@/components/keys";
import { StudioArt } from "@/components/studio-art";
import { ExternalLink } from "@/components/site";
import { getChimebar, getMoola } from "@/lib/releases";

export const metadata = { alternates: { canonical: "/" } };
const disciplines = [
  [
    "Design",
    "We prototype interactions, from the way a chart responds to a touch to the feel of a physical control.",
  ],
  [
    "Software",
    "We build web, mobile, and desktop apps, along with the services that connect them.",
  ],
  [
    "Hardware",
    "We experiment with circuits, enclosures, and embedded software to bring ideas off the screen.",
  ],
] as const;
const studio = "https://www.milbo.co/#studio";
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": studio,
      name: "Milbo",
      url: "https://www.milbo.co/",
      logo: "https://www.milbo.co/icon.svg",
      sameAs: ["https://github.com/Milbo-LLC"],
    },
    {
      "@type": "SoftwareApplication",
      name: "Moola",
      url: "https://moola.so/",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web, iOS",
      publisher: { "@id": studio },
    },
    {
      "@type": "SoftwareApplication",
      name: "Chimebar",
      url: "https://chimebar.com/",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS 14 or later",
      publisher: { "@id": studio },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};
export default async function Home() {
  const [mac, moola] = await Promise.all([getChimebar(), getMoola()]);
  return (
    <main className="wrap" id="main">
      <Engagement />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      />
      <section className="intro" aria-labelledby="headline">
        <div>
          <h1 id="headline">
            We design and
            <br />
            build products
            <br />
            of our own<span>.</span>
          </h1>
          <p>
            Milbo is an independent design and engineering studio in Salem,
            Massachusetts. We build software and prototype hardware.
          </p>
          <a className="text-link explore" href="#products">
            Explore our products <ArrowDown size={17} aria-hidden />
          </a>
        </div>
        <Keys />
      </section>
      <section id="products" aria-label="Products">
        <article className="moola" id="moola" data-product="moola">
          <div className="title">
            <Image src="/moola.svg" width={44} height={44} alt="" />
            <h2>
              <a href="/products/moola" data-action="details">
                Moola
              </a>
            </h2>
            <span className="badge">Free to start</span>
          </div>
          <p>
            Bring your accounts together, track your net worth, and set a
            financial goal. Check your progress on the web, desktop, or mobile.
          </p>
          <div className="actions">
            <ExternalLink
              action="website"
              className="pill"
              href="https://moola.so/"
            >
              Visit Moola
            </ExternalLink>
            <ExternalLink
              action="demo"
              className="text-link"
              href="https://moola.so/demo"
            >
              Try the demo
            </ExternalLink>
          </div>
          <div className="stage">
            <Balance />
          </div>
        </article>
        <article className="chimebar" id="chimebar" data-product="chimebar">
          <div className="title">
            <Image src="/chimebar.svg" width={44} height={44} alt="" />
            <h2>
              <a href="/products/chimebar" data-action="details">
                Chimebar
              </a>
            </h2>
            <span className="badge">macOS 14+</span>
          </div>
          <p>
            Follow seven coding agents from your Mac menu bar. Get an alert when
            a task needs you. Free and open source, with no account required for
            local use.
          </p>
          <div className="actions">
            <ExternalLink
              action="download"
              className="pill"
              href={mac.download}
            >
              Download for Mac
            </ExternalLink>
            <ExternalLink
              className="text-link"
              action="source"
              href="https://github.com/Milbo-LLC/chimebar"
            >
              GitHub
            </ExternalLink>
          </div>
          <div className="stage">
            <AgentDemo />
          </div>
        </article>
      </section>
      <section className="studio" id="studio" aria-labelledby="about">
        <div className="studio-intro">
          <h2 id="about">
            Independent
            <br /> by design<span>.</span>
          </h2>
          <p>
            We make products we want to use. The same studio that sketches the
            first interface writes the code, answers support questions, and
            ships the next release.
          </p>
        </div>
        <div className="disciplines">
          {disciplines.map(([kind, description]) => (
            <div key={kind}>
              <StudioArt kind={kind} />
              <h3>{kind}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="news" aria-label="Studio projects and releases">
        <div id="labs">
          <h2>
            Milbo Labs<span>.</span>
          </h2>
          <div className="lab-title">
            <Terminal size={22} aria-hidden />
            <h3>Chimebar for Linux workspaces</h3>
          </div>
          <p>
            Running agents on a Linux machine? Our open-source collector brings
            their activity to Chimebar on your Mac. Cloud sync is in beta.
          </p>
          <ExternalLink
            className="text-link"
            href="https://github.com/Milbo-LLC/chimebar/tree/main/collector"
          >
            Explore the collector
          </ExternalLink>
        </div>
        <div id="updates">
          <h2>
            Latest updates<span>.</span>
          </h2>
          {[mac, moola]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((item) => (
              <ExternalLink className="release" key={item.name} href={item.url}>
                <span>
                  <time dateTime={item.date}>
                    {new Date(item.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>
                  {item.title}
                </span>
              </ExternalLink>
            ))}
        </div>
      </section>
      <section className="reach">
        <h2>
          Talk to the studio<span>.</span>
        </h2>
        <div className="actions">
          <a href="/contact" className="pill">
            Contact Milbo
          </a>
          <a className="text-link" href="/support">
            Product support →
          </a>
        </div>
      </section>
    </main>
  );
}
