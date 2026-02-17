"use client";

import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

// Reusable line chart component for time-series data.
// `series` is an array of { name, data: number[], color }
// `labels` is the shared x-axis labels array
export default function LineChartComponent({ labels = [], series = [], height = 300 }) {
  // Build chart data: each point is { label, series1: val, series2: val, ... }
  const chartData = labels.map((label, i) => {
    const point = { label: formatLabel(label) };
    series.forEach((s) => {
      point[s.name] = s.data?.[i] ?? 0;
    });
    return point;
  });

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center text-muted-foreground" style={{ height }}>
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#a1a1aa" }}
          axisLine={false}
          tickLine={false}
          width={40}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#18181b",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "#a1a1aa" }}
        />
        {series.map((s) => (
          <Line
            key={s.name}
            type="monotone"
            dataKey={s.name}
            stroke={s.color || "#6366f1"}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}

// Format ISO date labels to short readable format
function formatLabel(label) {
  if (!label) return "";
  try {
    const d = new Date(label);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return label;
  }
}
