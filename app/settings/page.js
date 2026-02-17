"use client";

import { useState } from "react";
import { POSTHOG_PRODUCTS } from "@/lib/posthog-config";
import DashboardHeader from "@/components/dashboard/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RefreshCw, CheckCircle } from "lucide-react";

// Settings page — shows connected products and manual cache refresh.
export default function SettingsPage() {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshed, setRefreshed] = useState(false);

  async function handleRefreshCache() {
    setRefreshing(true);
    setRefreshed(false);

    try {
      const res = await fetch("/api/refresh-cache", { method: "POST" });
      if (res.ok) {
        setRefreshed(true);
        // Reset success message after 3 seconds
        setTimeout(() => setRefreshed(false), 3000);
      }
    } catch (err) {
      console.error("Failed to refresh cache:", err);
    }

    setRefreshing(false);
  }

  // Mask API key: show first 6 chars then asterisks
  function maskKey(key) {
    if (!key) return "Not configured";
    return key.slice(0, 6) + "••••••••";
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold">Settings</h1>

        <div className="space-y-6">
          {/* Connected Products */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Connected Products</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Project ID</TableHead>
                    <TableHead>API Key</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {POSTHOG_PRODUCTS.map((product) => (
                    <TableRow key={product.slug}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: product.color }}
                          />
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {product.projectId || "Not set"}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {maskKey(product.apiKey)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={product.projectId && product.apiKey ? "default" : "destructive"}
                        >
                          {product.projectId && product.apiKey ? "Connected" : "Missing config"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Cache Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cache Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm text-muted-foreground">
                Data is cached for 5 minutes to reduce API calls. Click below to
                force a fresh fetch on the next page load.
              </p>
              <div className="flex items-center gap-3">
                <Button onClick={handleRefreshCache} disabled={refreshing}>
                  <RefreshCw
                    className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                  />
                  {refreshing ? "Refreshing..." : "Refresh Cache"}
                </Button>
                {refreshed && (
                  <span className="flex items-center gap-1 text-sm text-green-500">
                    <CheckCircle className="h-4 w-4" />
                    Cache cleared
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Configuration Help */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Adding a New Product</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">
                <li>
                  Add the PostHog project ID and personal API key to your{" "}
                  <code className="rounded bg-secondary px-1 py-0.5 text-xs">.env.local</code>{" "}
                  file
                </li>
                <li>
                  Add a new product object to{" "}
                  <code className="rounded bg-secondary px-1 py-0.5 text-xs">
                    lib/posthog-config.js
                  </code>
                </li>
                <li>Redeploy the application</li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
