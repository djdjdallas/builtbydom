"use client";

import PortfolioSummary from "@/components/dashboard/portfolio-summary";
import ProductCard from "@/components/dashboard/product-card";
import DateRangeSelector from "@/components/dashboard/date-range-selector";

// Client wrapper for the dashboard — provides date range interactivity.
export default function DashboardContent({ products, days }) {
  return (
    <div className="space-y-6">
      {/* Controls row */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Portfolio Overview</h2>
        <DateRangeSelector />
      </div>

      {/* Portfolio summary metrics */}
      <PortfolioSummary products={products} />

      {/* Product cards grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </div>
  );
}
