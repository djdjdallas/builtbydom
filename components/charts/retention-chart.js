"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Simple retention table showing cohort retention percentages.
// `data` is the array from getRetention(): [{ day, cohortSize, retained: [{ day, count, percentage }] }]
export default function RetentionChart({ data = [] }) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center text-muted-foreground h-40">
        No retention data available
      </div>
    );
  }

  // Take the first cohort's retained data to show Day 0 through Day 7
  const cohort = data[0];
  if (!cohort?.retained?.length) {
    return (
      <div className="flex items-center justify-center text-muted-foreground h-40">
        No retention data available
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">Cohort Size</TableHead>
          {cohort.retained.map((_, i) => (
            <TableHead key={i} className="text-center">
              Day {i}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.slice(0, 5).map((row, rowIdx) => (
          <TableRow key={rowIdx}>
            <TableCell className="font-medium">{row.cohortSize}</TableCell>
            {row.retained.map((cell, cellIdx) => (
              <TableCell key={cellIdx} className="text-center">
                <span
                  className="inline-block rounded px-2 py-0.5 text-xs"
                  style={{
                    backgroundColor: `rgba(99, 102, 241, ${cell.percentage / 100})`,
                    color: cell.percentage > 50 ? "#fff" : "#a1a1aa",
                  }}
                >
                  {cell.percentage}%
                </span>
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
