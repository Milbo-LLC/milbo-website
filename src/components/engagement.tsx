"use client";
import { useEffect } from "react";

// Local-only signals for a future analytics listener. No visitor IDs, URLs,
// keystrokes, or network requests. Only measure interactions on the homepage.
export function Engagement() {
  useEffect(() => {
    if (
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    )
      return;
    const emit = (
      event: string,
      attributes: Record<string, string | number>,
    ) => {
      window.dispatchEvent(
        new CustomEvent("milbo:engagement", {
          detail: {
            event,
            ...attributes,
            layout: matchMedia("(max-width:690px)").matches
              ? "mobile"
              : "desktop",
          },
        }),
      );
    };
    function onClick(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const action = e.target.closest("[data-action]");
      const product = action
        ?.closest("[data-product]")
        ?.getAttribute("data-product");
      const name = action?.getAttribute("data-action");
      if (name && product) emit("product_click", { product, action: name });
    }
    const milestones = [25, 50, 75, 100];
    function onScroll() {
      const depth =
        ((window.scrollY + window.innerHeight + 1) /
          document.documentElement.scrollHeight) *
        100;
      while (milestones.length && depth >= milestones[0])
        emit("scroll_depth", { percent: milestones.shift()! });
    }
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
