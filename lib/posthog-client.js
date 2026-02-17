// Server-side PostHog API client.
// Uses the PostHog Query API (/api/projects/{id}/query/) — the newer endpoint
// that replaces the legacy insights endpoints.
// All functions run server-side only. Results cached in-memory for 5 minutes.

import { POSTHOG_API_HOST } from "./posthog-config";

// ---------------------------------------------------------------------------
// Simple in-memory cache (5 minute TTL)
// ---------------------------------------------------------------------------
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000;

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

export function invalidateCache() {
  cache.clear();
}

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------
async function posthogFetch(path, apiKey, options = {}) {
  const url = `${POSTHOG_API_HOST}${path}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    next: { revalidate: 300 },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`PostHog API ${res.status}: ${text.slice(0, 200)}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Query API helper — POST /api/projects/{id}/query/
// This is the modern PostHog endpoint that replaces legacy insight endpoints.
// ---------------------------------------------------------------------------
async function queryTrend(projectId, apiKey, { event, math, interval, dateFrom, breakdown, breakdownType }) {
  const cacheKey = `trend:${projectId}:${event}:${math}:${interval}:${dateFrom}:${breakdown || ""}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  // Build TrendsQuery using the Query API schema
  const query = {
    kind: "TrendsQuery",
    series: [
      {
        event,
        kind: "EventsNode",
        math: math || "total",
      },
    ],
    interval: interval || "day",
    dateRange: {
      date_from: dateFrom || "-30d",
    },
  };

  // Add breakdown if specified (for top referrers, top pages)
  if (breakdown) {
    query.breakdownFilter = {
      breakdown,
      breakdown_type: breakdownType || "event",
    };
  }

  const data = await posthogFetch(
    `/api/projects/${projectId}/query/`,
    apiKey,
    { method: "POST", body: JSON.stringify({ query }) }
  );

  setCache(cacheKey, data);
  return data;
}

// ---------------------------------------------------------------------------
// Public API functions
// ---------------------------------------------------------------------------

/**
 * Daily Active Users — unique users who triggered a pageview per day.
 * Uses math:"dau" which counts distinct persons per interval.
 * Returns { labels: string[], data: number[] }
 */
export async function getDAU(projectId, apiKey, days = 30) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "dau",
      interval: "day",
      dateFrom: `-${days}d`,
    });
    // Query API returns results[] array, each with labels[] and data[]
    const series = result.results?.[0] || {};
    return { labels: series.labels || [], data: series.data || [] };
  } catch (err) {
    console.error(`[PostHog] getDAU failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], error: err.message };
  }
}

/**
 * Weekly Active Users — unique users per week.
 */
export async function getWAU(projectId, apiKey, weeks = 12) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "dau",
      interval: "week",
      dateFrom: `-${weeks}w`,
    });
    const series = result.results?.[0] || {};
    return { labels: series.labels || [], data: series.data || [] };
  } catch (err) {
    console.error(`[PostHog] getWAU failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], error: err.message };
  }
}

/**
 * Monthly Active Users — unique users per month.
 */
export async function getMAU(projectId, apiKey, months = 6) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "dau",
      interval: "month",
      dateFrom: `-${months}m`,
    });
    const series = result.results?.[0] || {};
    return { labels: series.labels || [], data: series.data || [] };
  } catch (err) {
    console.error(`[PostHog] getMAU failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], error: err.message };
  }
}

/**
 * Top Referrers — pageviews broken down by $referring_domain.
 * Each breakdown value comes back as a separate series in results[].
 * We sum each series' data[] to get the total count per referrer.
 * Returns array of { name, count } sorted desc.
 */
export async function getTopReferrers(projectId, apiKey, days = 30) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "total",
      interval: "day",
      dateFrom: `-${days}d`,
      breakdown: "$referring_domain",
      breakdownType: "event",
    });

    const series = result.results || [];
    const referrers = series
      .map((s) => ({
        name: s.breakdown_value || s.label || "Direct",
        count: (s.data || []).reduce((a, b) => a + b, 0),
      }))
      .filter((r) => r.name && r.name !== "" && r.name !== "$direct")
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return referrers;
  } catch (err) {
    console.error(`[PostHog] getTopReferrers failed for project ${projectId}:`, err.message);
    return [];
  }
}

/**
 * Top Pages — pageviews broken down by $pathname.
 * Returns array of { path, count } sorted desc.
 */
export async function getTopPages(projectId, apiKey, days = 30) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "total",
      interval: "day",
      dateFrom: `-${days}d`,
      breakdown: "$pathname",
      breakdownType: "event",
    });

    const series = result.results || [];
    const pages = series
      .map((s) => ({
        path: s.breakdown_value || s.label || "/",
        count: (s.data || []).reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return pages;
  } catch (err) {
    console.error(`[PostHog] getTopPages failed for project ${projectId}:`, err.message);
    return [];
  }
}

/**
 * Total pageviews over time — total count of $pageview events per day.
 * Returns { labels, data, total }
 */
export async function getTotalEvents(projectId, apiKey, days = 30) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: "$pageview",
      math: "total",
      interval: "day",
      dateFrom: `-${days}d`,
    });
    const series = result.results?.[0] || {};
    const data = series.data || [];
    return {
      labels: series.labels || [],
      data,
      total: data.reduce((a, b) => a + b, 0),
    };
  } catch (err) {
    console.error(`[PostHog] getTotalEvents failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], total: 0, error: err.message };
  }
}

/**
 * Signups over time — tracks the configured signup event per day.
 */
export async function getSignups(projectId, apiKey, signupEvent = "user_signed_up", days = 30) {
  try {
    const result = await queryTrend(projectId, apiKey, {
      event: signupEvent,
      math: "total",
      interval: "day",
      dateFrom: `-${days}d`,
    });
    const series = result.results?.[0] || {};
    const data = series.data || [];
    return {
      labels: series.labels || [],
      data,
      total: data.reduce((a, b) => a + b, 0),
    };
  } catch (err) {
    console.error(`[PostHog] getSignups failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], total: 0, error: err.message };
  }
}

/**
 * Basic retention — uses the Query API RetentionQuery.
 * Returns array of cohorts, each with { day, cohortSize, retained: [{ day, count, percentage }] }
 */
export async function getRetention(projectId, apiKey) {
  const cacheKey = `retention:${projectId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const query = {
      kind: "RetentionQuery",
      retentionFilter: {
        retentionType: "retention_first_time",
        totalIntervals: 8,
        period: "Day",
        targetEntity: { id: "$pageview", type: "events" },
        returningEntity: { id: "$pageview", type: "events" },
      },
      dateRange: { date_from: "-30d" },
    };

    const data = await posthogFetch(
      `/api/projects/${projectId}/query/`,
      apiKey,
      { method: "POST", body: JSON.stringify({ query }) }
    );

    // Transform results into a simpler format
    const results = (data.results || []).map((row, i) => {
      const cohortSize = row.values?.[0]?.count || 0;
      return {
        day: i,
        cohortSize,
        retained: (row.values || []).map((v) => ({
          day: v.day || 0,
          count: v.count || 0,
          percentage: cohortSize > 0 ? Math.round((v.count / cohortSize) * 100) : 0,
        })),
      };
    });

    setCache(cacheKey, results);
    return results;
  } catch (err) {
    console.error(`[PostHog] getRetention failed for project ${projectId}:`, err.message);
    return [];
  }
}

/**
 * Recent events — latest events from the project.
 * Uses the standard events REST endpoint (not query API).
 * Returns array of { event, timestamp, properties }.
 */
export async function getRecentEvents(projectId, apiKey, limit = 50) {
  const cacheKey = `events:${projectId}:${limit}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const data = await posthogFetch(
      `/api/projects/${projectId}/events/?limit=${limit}`,
      apiKey
    );

    const events = (data.results || []).map((e) => ({
      event: e.event,
      timestamp: e.timestamp,
      distinctId: e.distinct_id,
      properties: {
        $current_url: e.properties?.$current_url,
        $pathname: e.properties?.$pathname,
        $browser: e.properties?.$browser,
        $os: e.properties?.$os,
        $referring_domain: e.properties?.$referring_domain,
      },
    }));

    setCache(cacheKey, events);
    return events;
  } catch (err) {
    console.error(`[PostHog] getRecentEvents failed for project ${projectId}:`, err.message);
    return [];
  }
}

/**
 * Fetch all key metrics for a product in parallel (used by dashboard cards).
 * Each metric is independent — one failure won't block the others.
 */
export async function getProductSummary(product, days = 30) {
  const { projectId, apiKey, signupEvent } = product;

  const [dau, wau, mau, events, signups, referrers] = await Promise.all([
    getDAU(projectId, apiKey, days),
    getWAU(projectId, apiKey, 12),
    getMAU(projectId, apiKey, 6),
    getTotalEvents(projectId, apiKey, days),
    getSignups(projectId, apiKey, signupEvent, days),
    getTopReferrers(projectId, apiKey, days),
  ]);

  return {
    slug: product.slug,
    name: product.name,
    color: product.color,
    url: product.url,
    dau,
    wau,
    mau,
    events,
    signups,
    referrers,
  };
}
