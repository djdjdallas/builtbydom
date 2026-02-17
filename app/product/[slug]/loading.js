import { ProductDetailSkeleton } from "@/components/dashboard/loading-skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-xl font-bold tracking-tight">Command Center</span>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <ProductDetailSkeleton />
      </main>
    </div>
  );
}
