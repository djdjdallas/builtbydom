// API route to invalidate the in-memory PostHog cache.
// Called from the settings page "Refresh Cache" button.
import { invalidateCache } from "@/lib/posthog-client";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST() {
  // Verify the user is authenticated
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  invalidateCache();
  return NextResponse.json({ success: true, message: "Cache invalidated" });
}
