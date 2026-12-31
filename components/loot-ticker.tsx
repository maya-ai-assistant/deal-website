"use client"

import { TrendingDown, Zap } from "lucide-react"
import { useLiveDeals, getDealDiscount } from "@/lib/use-live-deals"

export function LootTicker() {
  const { deals, loading } = useLiveDeals()
  const tickerDeals = [...deals].sort((a, b) => getDealDiscount(b) - getDealDiscount(a)).slice(0, 12)
  if (loading || tickerDeals.length === 0) return null
  return <div className="overflow-hidden border-y border-border bg-secondary py-2" aria-label="Latest live deals"><div className="flex animate-ticker">{[...tickerDeals, ...tickerDeals].map((deal, index) => <a key={`${deal.id}-${index}`} href={deal.affiliate_url} target="_blank" rel="noopener noreferrer sponsored" className="flex shrink-0 items-center gap-2 border-r border-border px-6"><Zap className="h-4 w-4 text-primary" /><span className="whitespace-nowrap font-semibold text-foreground">{deal.title}</span><span className="whitespace-nowrap text-muted-foreground">{getDealDiscount(deal) > 0 ? `- ${getDealDiscount(deal)}% OFF` : "- Live Deal"}</span><span className="whitespace-nowrap rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{deal.store || "India"}</span><TrendingDown className="h-4 w-4 text-primary" /></a>)}</div></div>
}
