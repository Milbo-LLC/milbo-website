import { ProductPage } from "@/components/product-page";
import { Balance } from "@/components/balance";
import { pageMetadata } from "@/lib/metadata";
const description =
  "Personal finance by Milbo. Track your net worth and set goals across your accounts. Try Moola with sample data, or find help with your workspace.";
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
        ["Visit Moola", "https://moola.so/"],
        ["Try the demo", "https://moola.so/demo"],
        ["Moola support", "https://moola.so/support"],
        ["Release notes", "https://blog.moola.so/changelog"],
        ["Privacy", "https://moola.so/privacy"],
      ]}
    >
      <Balance />
    </ProductPage>
  );
}
