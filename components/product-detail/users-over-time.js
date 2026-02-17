"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import LineChartComponent from "@/components/charts/line-chart";

// Users over time with DAU/WAU/MAU toggle.
export default function UsersOverTime({ dau, wau, mau, color }) {
  const [view, setView] = useState("dau");

  const viewConfig = {
    dau: { data: dau, label: "Daily Active Users" },
    wau: { data: wau, label: "Weekly Active Users" },
    mau: { data: mau, label: "Monthly Active Users" },
  };

  const current = viewConfig[view];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">Users Over Time</CardTitle>
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          {Object.entries(viewConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                view === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <LineChartComponent
          labels={current.data?.labels || []}
          series={[
            {
              name: current.label,
              data: current.data?.data || [],
              color: color,
            },
          ]}
          height={320}
        />
      </CardContent>
    </Card>
  );
}
