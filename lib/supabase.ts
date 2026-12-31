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

export async function fetchLiveDeals(): Promise<LiveDeal[]> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return [];
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/deals?is_active=eq.true&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}
