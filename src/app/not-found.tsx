import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="wrap info">
      <h1>
        404<span>.</span>
      </h1>
      <p>
        We couldn’t find that page. Explore our products or get help from the
        studio.
      </p>
      <div className="actions">
        <Link href="/#products" className="pill">
          Explore products
        </Link>
        <a className="text-link" href="/support">
          Get support
        </a>
      </div>
    </main>
  );
}
