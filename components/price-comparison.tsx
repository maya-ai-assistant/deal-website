"use client"

import { useMemo, useState } from "react"
import { ArrowRight, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLiveDeals, getDealDiscount, formatDealPrice } from "@/lib/use-live-deals"

export function PriceComparison() {
  const { deals, loading } = useLiveDeals()
  const [query, setQuery] = useState("")
  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1)
    if (!terms.length) return []
    return deals.filter((deal) => terms.some((term) => deal.title.toLowerCase().includes(term) || deal.category.toLowerCase().includes(term))).sort((a, b) => Number(a.price) - Number(b.price)).slice(0, 12)
  }, [deals, query])
  const lowest = results[0]
  return <section id="compare" className="border-y border-border bg-card/50 py-9 sm:py-12"><div className="container mx-auto px-3 sm:px-4"><div className="mx-auto mb-6 max-w-2xl text-center"><p className="text-xs font-bold tracking-[0.2em] text-primary">SHOP SMARTER</p><h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Compare Live Prices</h2><p className="mt-2 text-sm text-muted-foreground">Search a product or brand to compare matching live store offers.</p></div><label className="relative mx-auto mb-5 block max-w-xl"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try iPhone, Samsung, headphones…" className="h-12 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary" /></label>{loading && <p className="py-6 text-center text-muted-foreground">Loading live price data…</p>}{!loading && query && results.length === 0 && <p className="py-6 text-center text-muted-foreground">No matching live offers found yet.</p>}{results.length > 0 && <div className="mx-auto max-w-4xl space-y-2">{results.map((deal) => <div key={deal.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 sm:p-4"><div className="min-w-0 flex-1"><p className="line-clamp-1 text-sm font-semibold">{deal.title}</p><p className="mt-1 text-xs text-muted-foreground">{deal.store} · {getDealDiscount(deal)}% OFF</p></div><div className="text-right"><p className="font-extrabold text-neon-green">{formatDealPrice(Number(deal.price))}</p>{deal.id === lowest?.id && <span className="text-[10px] font-bold text-emerald-400">LOWEST PRICE</span>}</div><Button asChild size="sm" className="bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"><a href={deal.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Buy Now <ArrowRight className="h-3.5 w-3.5" /></a></Button></div>)}</div>}{!query && <p className="text-center text-xs text-muted-foreground">Enter a product name to see available live prices.</p>}</div></section>
}
