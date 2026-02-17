import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/posthog-config";
import {
  getDAU,
  getWAU,
  getMAU,
  getTopPages,
  getTopReferrers,
  getRetention,
  getRecentEvents,
  getSignups,
  getTotalEvents,
} from "@/lib/posthog-client";
import DashboardHeader from "@/components/dashboard/header";
import UsersOverTime from "@/components/product-detail/users-over-time";
import TopPages from "@/components/product-detail/top-pages";
import TopReferrers from "@/components/product-detail/top-referrers";
import RetentionChart from "@/components/charts/retention-chart";
import EventStream from "@/components/product-detail/event-stream";
import SignupsChart from "@/components/product-detail/signups-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ExternalLink } from "lucide-react";

// Product detail page — full analytics view for a single product.
// All data is fetched server-side in parallel.
export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const { projectId, apiKey, signupEvent, name, color, url } = product;

  // Fetch all data in parallel
  const [dau, wau, mau, pages, referrers, retention, events, signups, totalEvents] =
    await Promise.all([
      getDAU(projectId, apiKey, 30),
      getWAU(projectId, apiKey, 12),
      getMAU(projectId, apiKey, 6),
      getTopPages(projectId, apiKey, 30),
      getTopReferrers(projectId, apiKey, 30),
      getRetention(projectId, apiKey),
      getRecentEvents(projectId, apiKey, 50),
      getSignups(projectId, apiKey, signupEvent, 30),
      getTotalEvents(projectId, apiKey, 30),
    ]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Page header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <h1 className="text-2xl font-bold">{name}</h1>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>
              Pageviews:{" "}
              <span className="font-medium text-foreground">
                {(totalEvents?.total || 0).toLocaleString()}
              </span>
            </span>
            <span>
              Signups:{" "}
              <span className="font-medium text-foreground">
                {(signups?.total || 0).toLocaleString()}
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {/* Users over time with DAU/WAU/MAU toggle */}
          <UsersOverTime dau={dau} wau={wau} mau={mau} color={color} />

          {/* Top pages and referrers side by side */}
          <div className="grid gap-4 md:grid-cols-2">
            <TopPages pages={pages} color={color} />
            <TopReferrers referrers={referrers} color={color} />
          </div>

          {/* Retention */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Retention</CardTitle>
            </CardHeader>
            <CardContent>
              <RetentionChart data={retention} />
            </CardContent>
          </Card>

          {/* Signups chart */}
          <SignupsChart signups={signups} color={color} />

          {/* Event stream */}
          <EventStream events={events} />
        </div>
      </main>
    </div>
  );
}
