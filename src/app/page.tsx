import { Engagement } from "@/components/engagement";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { Balance } from "@/components/balance";
import { AgentDemo } from "@/components/agent-demo";
import { LetterIcon } from "@/components/nav-icons";
import { Headline } from "@/components/headline";
import { Keys } from "@/components/keys";
import { StudioArt } from "@/components/studio-art";
import { ExternalLink } from "@/components/site";
import { getChimebar, getMoola } from "@/lib/releases";

export const metadata = { alternates: { canonical: "/" } };
const disciplines = [
  [
    "Design",
    "we test ideas with working prototypes, right down to how a chart feels under your finger.",
  ],
  [
    "Software",
    "some ideas need a full dashboard. others fit in your menu bar. we build for the web, desktop, and mobile.",
  ],
  [
    "Hardware",
    "we’re prototyping devices to explore which tasks feel better with a physical control.",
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
          <Headline />
          <p>
            we make things we wish existed.
            <br />
            sometimes it’s an app.
            <br />
            sometimes it’s a circuit board.
          </p>
          <a className="text-link explore" href="#products">
            explore our products <ArrowDown size={17} aria-hidden />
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
                moola
              </a>
            </h2>
            <span className="badge">free to start</span>
          </div>
          <p>
            see what you own, what you owe, and what’s changed since last month.
            link your accounts or add balances by hand.
          </p>
          <div className="actions">
            <ExternalLink
              action="website"
              className="pill"
              href="https://moola.so/"
            >
              visit moola
            </ExternalLink>
            <ExternalLink
              action="demo"
              className="text-link"
              href="https://moola.so/demo"
            >
              try the demo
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
                chimebar
              </a>
            </h2>
            <span className="badge">macOS 14+</span>
          </div>
          <p>
            follow coding agents from your Mac’s menu bar. get a ping when they
            finish or need a decision. free and open source.
          </p>
          <div className="actions">
            <ExternalLink
              action="download"
              className="pill"
              href={mac.download}
            >
              download for Mac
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
            about milbo<span>.</span>
          </h2>
          <p>
            milbo is an independent design and engineering company in salem,
            massachusetts. we spend an unreasonable amount of time on little
            things, like how a button feels when you press it.
          </p>
        </div>
        <div className="disciplines">
          {disciplines.map(([kind, description]) => (
            <div key={kind}>
              <StudioArt kind={kind} />
              <h3>{kind.toLowerCase()}</h3>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="news" id="updates" aria-labelledby="updates-heading">
        <h2 id="updates-heading">
          product updates<span>.</span>
        </h2>
        <div>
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
          have a question<span>?</span>
        </h2>
        <div className="actions">
          <a href="/contact" className="pill">
            get in touch <LetterIcon />
          </a>
          <a className="text-link" href="/support">
            product support →
          </a>
        </div>
      </section>
    </main>
  );
}
