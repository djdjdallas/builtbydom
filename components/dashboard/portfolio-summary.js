"use client";

import { Card, CardContent } from "@/components/ui/card";
import Sparkline from "@/components/charts/sparkline";

// Portfolio-level summary row — shows totals across all products.
// Each metric card shows the current value, a sparkline, and % change.
export default function PortfolioSummary({ products = [] }) {
  // Aggregate metrics across all products
  const totalDAU = products.reduce(
    (sum, p) => sum + (lastValue(p.dau?.data) || 0),
    0
  );
  const totalWAU = products.reduce(
    (sum, p) => sum + (lastValue(p.wau?.data) || 0),
    0
  );
  const totalMAU = products.reduce(
    (sum, p) => sum + (lastValue(p.mau?.data) || 0),
    0
  );
  const totalEvents = products.reduce(
    (sum, p) => sum + (p.events?.total || 0),
    0
  );

  // Aggregate sparkline data (sum each day across products)
  const dauSparkline = aggregateSparklines(products.map((p) => p.dau?.data || []));
  const eventsSparkline = aggregateSparklines(products.map((p) => p.events?.data || []));

  const metrics = [
    {
      label: "Total DAU",
      value: formatNumber(totalDAU),
      sparkline: dauSparkline,
      change: calcChange(dauSparkline),
      color: "#6366f1",
    },
    {
      label: "Total WAU",
      value: formatNumber(totalWAU),
      sparkline: aggregateSparklines(products.map((p) => p.wau?.data || [])),
      change: calcChange(aggregateSparklines(products.map((p) => p.wau?.data || []))),
      color: "#22c55e",
    },
    {
      label: "Total MAU",
      value: formatNumber(totalMAU),
      sparkline: aggregateSparklines(products.map((p) => p.mau?.data || [])),
      change: calcChange(aggregateSparklines(products.map((p) => p.mau?.data || []))),
      color: "#a855f7",
    },
    {
      label: "Total Pageviews",
      value: formatNumber(totalEvents),
      sparkline: eventsSparkline,
      change: calcChange(eventsSparkline),
      color: "#f59e0b",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {metrics.map((m) => (
        <Card key={m.label}>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">{m.label}</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold">{m.value}</span>
              {m.change !== null && (
                <span
                  className={`text-xs font-medium ${
                    m.change >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {m.change >= 0 ? "+" : ""}
                  {m.change}%
                </span>
              )}
            </div>
            <div className="mt-2">
              <Sparkline data={m.sparkline} color={m.color} height={28} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Get the last value in an array
function lastValue(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr[arr.length - 1];
}

// Sum sparkline arrays element-wise across products
function aggregateSparklines(arrays) {
  if (arrays.length === 0) return [];
  const maxLen = Math.max(...arrays.map((a) => a.length));
  const result = new Array(maxLen).fill(0);
  for (const arr of arrays) {
    for (let i = 0; i < arr.length; i++) {
      result[i + (maxLen - arr.length)] += arr[i] || 0;
    }
  }
  return result;
}

// Calculate % change: compare last half vs first half
function calcChange(data) {
  if (!data || data.length < 2) return null;
  const mid = Math.floor(data.length / 2);
  const firstHalf = data.slice(0, mid).reduce((a, b) => a + b, 0);
  const secondHalf = data.slice(mid).reduce((a, b) => a + b, 0);
  if (firstHalf === 0) return secondHalf > 0 ? 100 : 0;
  return Math.round(((secondHalf - firstHalf) / firstHalf) * 100);
}

function formatNumber(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}
