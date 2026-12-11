import { createFileRoute } from "@tanstack/react-router";
import { BreatheWiseApp } from "@/components/breathewise-app";
export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "BreatheWise AI — Air quality history" },
      {
        name: "description",
        content:
          "Explore recent Open-Meteo / CAMS modeled AQI trends with transparent data attribution.",
      },
      { property: "og:title", content: "BreatheWise AI — Air quality history" },
      {
        property: "og:description",
        content: "A closer look at provider-supplied modeled air-quality patterns.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <BreatheWiseApp view="history" />,
});
