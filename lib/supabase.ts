export interface LiveDeal {
  id: string;
  title: string;
  price: number;
  original_price: number | null;
  image_url: string | null;
  affiliate_url: string;
  store: string;
  category: string;
  is_active: boolean;
  created_at: string;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export function getSupabaseConfigStatus() {
  return {
    urlSet: Boolean(SUPABASE_URL),
    anonKeySet: Boolean(SUPABASE_ANON_KEY),
  };
}

export interface LiveDealsFetchResult {
  deals: LiveDeal[];
  status: string;
}

export async function fetchLiveDeals(): Promise<LiveDealsFetchResult> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    const missing = [
      !SUPABASE_URL ? "NEXT_PUBLIC_SUPABASE_URL" : "",
      !SUPABASE_ANON_KEY ? "NEXT_PUBLIC_SUPABASE_ANON_KEY" : "",
    ].filter(Boolean).join(", ");
    return { deals: [], status: `Error: Missing environment variable(s): ${missing}` };
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/deals?is_active=eq.true&order=created_at.desc`,
      {
        cache: "no-store",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    if (!res.ok) {
      const responseText = await res.text();
      const detail = responseText.trim();
      return {
        deals: [],
        status: `Error: HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}${detail ? ` — ${detail}` : ""}`,
      };
    }

    const deals = await res.json();
    if (!Array.isArray(deals)) {
      return { deals: [], status: "Error: Supabase response was not an array" };
    }
    return { deals, status: `Loaded: ${deals.length} deals` };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { deals: [], status: `Error: ${message}` };
  }
}
