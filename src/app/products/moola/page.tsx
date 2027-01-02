import { ProductPage } from "@/components/product-page";
import { Balance } from "@/components/balance";
import { pageMetadata } from "@/lib/metadata";
const description =
  "track your net worth across bank accounts, investments, and debts. set a goal and see how close you are on the web, desktop, or mobile.";
export const metadata = pageMetadata(
  "Moola",
  description,
  "/products/moola",
  "/moola-social.png",
);
export default function Moola() {
  return (
    <ProductPage
      name="Moola"
      description={description}
      links={[
        ["visit moola", "https://moola.so/"],
        ["try the demo", "https://moola.so/demo"],
        ["moola support", "https://moola.so/support"],
        ["release notes", "https://blog.moola.so/changelog"],
        ["privacy", "https://moola.so/privacy"],
      ]}
    >
      <Balance />
    </ProductPage>
  );
}
