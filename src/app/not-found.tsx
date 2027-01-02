import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="wrap info">
      <h1>
        404<span>.</span>
      </h1>
      <p>we couldn’t find that page. try one of the links below.</p>
      <div className="actions">
        <Link href="/#products" className="pill">
          explore products
        </Link>
        <a className="text-link" href="/support">
          get support
        </a>
      </div>
    </main>
  );
}
