"use client";

import { useRouter, useSearchParams } from "next/navigation";

const RANGES = [
  { label: "7d", value: "7" },
  { label: "14d", value: "14" },
  { label: "30d", value: "30" },
  { label: "90d", value: "90" },
];

// Date range selector that updates the URL search params.
// The active range is read from ?days= param (default 30).
export default function DateRangeSelector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("days") || "30";

  function handleSelect(value) {
    const params = new URLSearchParams(searchParams);
    params.set("days", value);
    router.push(`?${params.toString()}`);
  }

  return (
    <div className="flex gap-1 rounded-lg bg-secondary p-1">
      {RANGES.map((r) => (
        <button
          key={r.value}
          onClick={() => handleSelect(r.value)}
          className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
            current === r.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
