"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import LineChartComponent from "@/components/charts/line-chart";

// Signups over time line chart.
export default function SignupsChart({ signups, color }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Signups Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <LineChartComponent
          labels={signups?.labels || []}
          series={[
            {
              name: "Signups",
              data: signups?.data || [],
              color: color,
            },
          ]}
          height={240}
        />
        {signups?.total != null && (
          <p className="mt-2 text-sm text-muted-foreground">
            Total signups in period:{" "}
            <span className="font-medium text-foreground">{signups.total}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
