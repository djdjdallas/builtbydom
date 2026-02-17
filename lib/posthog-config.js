// PostHog product configuration — single source of truth.
// To add a new product, add a new object here and the corresponding env vars.
// Each product maps to a separate PostHog project.

export const POSTHOG_API_HOST =
  process.env.POSTHOG_API_HOST || "https://us.posthog.com";

export const POSTHOG_PRODUCTS = [
  {
    name: "Flip Checker",
    slug: "flip-checker",
    projectId: process.env.POSTHOG_FLIPCHECKER_PROJECT_ID,
    apiKey: process.env.POSTHOG_FLIPCHECKER_API_KEY,
    url: "https://flipchecker.app",
    color: "#f97316",
    // Custom event name used for signup tracking (configure per product)
    signupEvent: "user_signed_up",
  },
  {
    name: "Genscript",
    slug: "genscript",
    projectId: process.env.POSTHOG_GENSCRIPT_PROJECT_ID,
    apiKey: process.env.POSTHOG_GENSCRIPT_API_KEY,
    url: "https://genscript.app",
    color: "#6366f1",
    signupEvent: "user_signed_up",
  },
  {
    name: "Poise",
    slug: "poise",
    projectId: process.env.POSTHOG_POISE_PROJECT_ID,
    apiKey: process.env.POSTHOG_POISE_API_KEY,
    url: "https://poise.app",
    color: "#a855f7",
    signupEvent: "user_signed_up",
  },
  {
    name: "Reelytics",
    slug: "reelytics",
    projectId: process.env.POSTHOG_REELYTICS_PROJECT_ID,
    apiKey: process.env.POSTHOG_REELYTICS_API_KEY,
    url: "https://reelytics.app",
    color: "#ec4899",
    signupEvent: "user_signed_up",
  },
  {
    name: "Safe Baby",
    slug: "safe-baby",
    projectId: process.env.POSTHOG_SAFEBABY_PROJECT_ID,
    apiKey: process.env.POSTHOG_SAFEBABY_API_KEY,
    url: "https://safebaby.app",
    color: "#22c55e",
    signupEvent: "user_signed_up",
  },
  {
    name: "Statement Desk",
    slug: "statement-desk",
    projectId: process.env.POSTHOG_STATEMENTDESK_PROJECT_ID,
    apiKey: process.env.POSTHOG_STATEMENTDESK_API_KEY,
    url: "https://statementdesk.com",
    color: "#3b82f6",
    signupEvent: "user_signed_up",
  },
];

// Helper to find a product by slug
export function getProductBySlug(slug) {
  return POSTHOG_PRODUCTS.find((p) => p.slug === slug);
}
