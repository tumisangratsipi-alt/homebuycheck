"use server";

import { createClient } from "@supabase/supabase-js";
import {
  captureEndpoint,
  normalizeCapturePayload,
} from "@/lib/email-capture";

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function captureEmail(input: {
  email: string;
  site?: string;
  pagePath?: string;
}): Promise<{ ok: boolean; error?: string; noop?: boolean }> {
  const payload = normalizeCapturePayload(input);
  if ("error" in payload) return { ok: false, error: payload.error };

  const endpoint = captureEndpoint();
  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: payload.email,
          site: payload.site,
          pagePath: payload.pagePath,
          offer: "lender-prep-checklist",
        }),
      });
      if (!response.ok) {
        return { ok: false, error: "Could not save. Try again." };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not save. Try again." };
    }
  }

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase.from("email_captures").insert({
      email: payload.email,
      calculator_type: "home_affordability",
      source: payload.site,
      page_path: payload.pagePath,
    });
    if (error) {
      if (error.code === "23505") return { ok: true };
      console.error("[email:homebuycheck]", error.message);
      return { ok: false, error: "Could not save. Try again." };
    }
    return { ok: true };
  }

  return { ok: true, noop: true };
}
