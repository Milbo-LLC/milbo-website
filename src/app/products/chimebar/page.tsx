import { ProductPage } from "@/components/product-page";
import { AgentDemo } from "@/components/agent-demo";
import { pageMetadata } from "@/lib/metadata";
import { getChimebar } from "@/lib/releases";
const description =
  "Milbo’s free, open-source menu bar app for coding agents. Runs locally on Apple silicon and Intel Macs with macOS 14 or later. Optional cloud sync is in beta.";
export const metadata = pageMetadata(
  "Chimebar",
  description,
  "/products/chimebar",
  "/chimebar-social.png",
);
export default async function Chimebar() {
  const release = await getChimebar();
  return (
    <ProductPage
      name="Chimebar"
      description={description}
      links={[
        ["Download for Mac", release.download],
        ["Visit Chimebar", "https://chimebar.com/"],
        ["Setup guide", "https://chimebar.com/setup.html"],
        ["Chimebar support", "https://chimebar.com/support.html"],
        ["Release notes", release.url],
        ["Source code", "https://github.com/Milbo-LLC/chimebar"],
      ]}
    >
      <AgentDemo />
    </ProductPage>
  );
}
