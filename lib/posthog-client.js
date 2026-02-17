// Server-side PostHog API client.
// All functions call the PostHog REST API and should only run on the server.
// Results are cached in-memory for 5 minutes to avoid excessive API calls.

import { POSTHOG_API_HOST } from "./posthog-config";

// ---------------------------------------------------------------------------
// Simple in-memory cache (5 minute TTL)
// ---------------------------------------------------------------------------
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached(key) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// Clear all cached data (called from settings page refresh)
export function invalidateCache() {
  cache.clear();
}

// ---------------------------------------------------------------------------
// Core fetch helper — calls PostHog API with auth header
// ---------------------------------------------------------------------------
async function posthogFetch(path, apiKey, options = {}) {
  const url = `${POSTHOG_API_HOST}${path}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    // Next.js fetch cache — revalidate every 5 min as a backup
    next: { revalidate: 300 },
    ...options,
  });

  if (!res.ok) {
    throw new Error(`PostHog API error ${res.status}: ${res.statusText}`);
  }

  return res.json();
}

// Helper to build a date string N days ago (YYYY-MM-DD)
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

// ---------------------------------------------------------------------------
// Trend query helper — calls the insights/trend endpoint with a HogQL filter
// PostHog Trends API returns an array of series, each with labels[] and data[]
// ---------------------------------------------------------------------------
async function queryTrend(projectId, apiKey, { event, math, interval, dateFrom, dateTo, properties, breakdown, breakdownType }) {
  const cacheKey = `trend:${projectId}:${event}:${math}:${interval}:${dateFrom}:${dateTo}:${breakdown || ""}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const body = {
    insight: "TRENDS",
    events: [
      {
        id: event,
        math: math || "total",
        type: "events",
        ...(properties ? { properties } : {}),
      },
    ],
    interval: interval || "day",
    date_from: dateFrom || `-30d`,
    ...(dateTo ? { date_to: dateTo } : {}),
    ...(breakdown ? { breakdown, breakdown_type: breakdownType || "event" } : {}),
  };

  const data = await posthogFetch(
    `/api/projects/${projectId}/insights/trend/?format=json`,
    apiKey,
    { method: "POST", body: JSON.stringify(body) }
  );

  setCache(cacheKey, data);
  return data;
}

// ---------------------------------------------------------------------------
// Public API functions
// ---------------------------------------------------------------------------

/**
 * Daily Active Users — unique users who triggered any event per day.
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
    const series = result.result?.[0] || {};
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
    const series = result.result?.[0] || {};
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
    const series = result.result?.[0] || {};
    return { labels: series.labels || [], data: series.data || [] };
  } catch (err) {
    console.error(`[PostHog] getMAU failed for project ${projectId}:`, err.message);
    return { labels: [], data: [], error: err.message };
  }
}

/**
 * Top Referrers — pageviews broken down by $referring_domain.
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

    // Each breakdown value is a separate series — sum up each series' data
    const series = result.result || [];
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

    const series = result.result || [];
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
 * Total events over time — total count of all events per day.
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
    const series = result.result?.[0] || {};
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
    const series = result.result?.[0] || {};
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
 * Basic retention — users who came back within 7 days of their first visit.
 * Uses the PostHog retention insight endpoint.
 */
export async function getRetention(projectId, apiKey) {
  const cacheKey = `retention:${projectId}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const body = {
      insight: "RETENTION",
      target_entity: { id: "$pageview", type: "events" },
      returning_entity: { id: "$pageview", type: "events" },
      retention_type: "retention_first_time",
      total_intervals: 8,
      period: "Day",
    };

    const data = await posthogFetch(
      `/api/projects/${projectId}/insights/retention/?format=json`,
      apiKey,
      { method: "POST", body: JSON.stringify(body) }
    );

    // Transform into a simpler format: array of { day, percentage }
    const result = (data.result || []).map((row, i) => {
      const cohortSize = row.values?.[0]?.count || 0;
      return {
        day: i,
        cohortSize,
        retained: row.values?.map((v) => ({
          day: v.day || 0,
          count: v.count || 0,
          percentage: cohortSize > 0 ? Math.round((v.count / cohortSize) * 100) : 0,
        })) || [],
      };
    });

    setCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`[PostHog] getRetention failed for project ${projectId}:`, err.message);
    return [];
  }
}

/**
 * Recent events — latest 50 events from the project.
 * Returns array of { event, timestamp, properties }.
 */
export async function getRecentEvents(projectId, apiKey, limit = 50) {
  const cacheKey = `events:${projectId}:${limit}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const data = await posthogFetch(
      `/api/projects/${projectId}/events/?limit=${limit}&orderBy=-timestamp`,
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
 * Gracefully handles partial failures — each metric independent.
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
