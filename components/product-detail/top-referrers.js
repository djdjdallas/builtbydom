"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BarChartComponent from "@/components/charts/bar-chart";

// Top referrers bar chart — shows top referring domains.
export default function TopReferrers({ referrers = [], color }) {
  const chartData = referrers.map((r) => ({
    name: r.name.length > 30 ? r.name.slice(0, 30) + "..." : r.name,
    value: r.count,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Top Referrers</CardTitle>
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
