import { ProductPage } from "@/components/product-page";
import { AgentDemo } from "@/components/agent-demo";
import { pageMetadata } from "@/lib/metadata";
import { getChimebar } from "@/lib/releases";
const description =
  "get a notification when a coding agent finishes or needs a decision. chimebar runs locally on Macs with macOS 14 or later. optional cloud sync is in beta.";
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
        ["download for Mac", release.download],
        ["visit chimebar", "https://chimebar.com/"],
        ["setup guide", "https://chimebar.com/setup.html"],
        [
          "Linux collector for remote agents",
          "https://github.com/Milbo-LLC/chimebar/tree/main/collector",
        ],
        ["chimebar support", "https://chimebar.com/support.html"],
        ["release notes", release.url],
        ["source code", "https://github.com/Milbo-LLC/chimebar"],
      ]}
    >
      <AgentDemo />
    </ProductPage>
  );
}
