import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/dashboard/dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yaglob Business Suite — Business Dashboard" },
      {
        name: "description",
        content: "A premium business dashboard for sales, leads, invoices, inventory, and meetings.",
      },
      { property: "og:title", content: "Yaglob Business Suite — Business Dashboard" },
      {
        property: "og:description",
        content: "Track business activity, invoices, inventory, and meetings in one clear workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});
