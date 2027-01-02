import Link from "next/link";
import { ExternalLink } from "./site";
export function ProductPage({
  name,
  description,
  links,
  children,
}: {
  name: string;
  description: string;
  links: [string, string][];
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="wrap product-page">
      <div>
        <Link href="/#products" className="text-link">
          ← all products
        </Link>
        <h1>
          {name.toLowerCase()}
          <span>.</span>
        </h1>
        <p>{description}</p>
        <div className="resources">
          {links.map(([label, url]) => (
            <ExternalLink key={label} href={url}>
              {label}
            </ExternalLink>
          ))}
        </div>
      </div>
      <div className={name.toLowerCase()}>{children}</div>
    </main>
  );
}
