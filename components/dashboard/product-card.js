"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import Sparkline from "@/components/charts/sparkline";

// Individual product card shown on the main dashboard grid.
export default function ProductCard({ product }) {
  const { name, slug, color, url, dau, wau, mau, events, referrers } = product;

  const currentDAU = lastValue(dau?.data);
  const currentWAU = lastValue(wau?.data);
  const currentMAU = lastValue(mau?.data);
  const hasError = dau?.error || events?.error;

  return (
    <Card className="overflow-hidden transition-colors hover:border-foreground/20">
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-4 pb-2">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          <Link
            href={`/product/${slug}`}
            className="font-semibold hover:underline"
          >
            {name}
          </Link>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </CardHeader>

      <CardContent className="space-y-3 p-4 pt-0">
        {hasError ? (
          <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            Failed to load data
          </div>
        ) : (
          <>
            {/* Key metrics row */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <MetricCell label="DAU" value={currentDAU} />
              <MetricCell label="WAU" value={currentWAU} />
              <MetricCell label="MAU" value={currentMAU} />
            </div>

            {/* DAU sparkline */}
            <Sparkline data={dau?.data || []} color={color} height={28} />

            {/* Pageviews */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Pageviews</span>
              <span className="font-medium">{formatNumber(events?.total || 0)}</span>
            </div>

            {/* Top referrers */}
            {referrers && referrers.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Top Referrers</p>
                <div className="flex flex-wrap gap-1">
                  {referrers.slice(0, 3).map((r) => (
                    <Badge key={r.name} variant="secondary" className="text-xs">
                      {r.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* View details link */}
            <Link
              href={`/product/${slug}`}
              className="block text-center text-sm text-muted-foreground hover:text-foreground"
            >
              View Details &rarr;
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function MetricCell({ label, value }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-bold">{formatNumber(value)}</p>
    </div>
  );
}

function lastValue(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr[arr.length - 1];
}

function formatNumber(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}
