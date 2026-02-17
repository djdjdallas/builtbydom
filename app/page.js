import { Suspense } from "react";
import { POSTHOG_PRODUCTS } from "@/lib/posthog-config";
import { getProductSummary } from "@/lib/posthog-client";
import DashboardHeader from "@/components/dashboard/header";
import DashboardContent from "./dashboard-content";
import { DashboardSkeleton } from "@/components/dashboard/loading-skeleton";

// Main dashboard page — server component that fetches all product data.
// The date range is controlled via ?days= search param.
export default async function DashboardPage({ searchParams }) {
  const params = await searchParams;
  const days = parseInt(params?.days) || 30;

  // Fetch all product summaries in parallel — each product fetches independently
  // so one failure doesn't block the others
  const products = await Promise.all(
    POSTHOG_PRODUCTS.map((product) => getProductSummary(product, days))
  );

  const lastRefreshed = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader lastRefreshed={lastRefreshed} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardContent products={products} days={days} />
        </Suspense>
      </main>
    </div>
  );
}
