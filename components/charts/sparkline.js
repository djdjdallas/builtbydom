"use client";

import { ResponsiveContainer, AreaChart, Area } from "recharts";

// Tiny inline sparkline used in summary cards and product cards.
// Accepts data as an array of numbers and a color string.
export default function Sparkline({ data = [], color = "#6366f1", height = 32 }) {
  const chartData = data.map((value, i) => ({ i, value }));

  if (chartData.length === 0) {
    return <div style={{ height }} className="w-full" />;
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
        <defs>
          <linearGradient id={`sparkGrad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#sparkGrad-${color.replace("#", "")})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
