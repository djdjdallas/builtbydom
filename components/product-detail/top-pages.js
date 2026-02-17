"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BarChartComponent from "@/components/charts/bar-chart";

// Top pages bar chart — shows most visited pages by pageview count.
export default function TopPages({ pages = [], color }) {
  const chartData = pages.map((p) => ({
    name: p.path.length > 30 ? p.path.slice(0, 30) + "..." : p.path,
    value: p.count,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Top Pages</CardTitle>
      </CardHeader>
      <CardContent>
        <BarChartComponent
          data={chartData}
          color={color}
          height={Math.max(200, chartData.length * 36)}
        />
      </CardContent>
    </Card>
  );
}
