"use client"

import { ArrowRight, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLiveDeals, getDealDiscount, formatDealPrice, getTopLiveDeal } from "@/lib/use-live-deals"

export function HeroBanner() {
  const { deals, loading } = useLiveDeals()
  const deal = getTopLiveDeal(deals)
  const discount = deal ? getDealDiscount(deal) : 0

  if (loading) return <section className="border-b border-border bg-card py-12"><div className="container mx-auto px-4 text-center text-muted-foreground">Loading today&apos;s live deal…</div></section>
  if (!deal) return <section className="border-b border-border bg-card py-12"><div className="container mx-auto px-4 text-center"><p className="text-sm font-semibold text-primary">DEAL OF THE DAY</p><h1 className="mt-3 text-3xl font-bold text-foreground">Fresh Indian deals are coming soon</h1><p className="mt-2 text-muted-foreground">New offers will appear here after the next live sync.</p></div></section>

  return <section className="relative overflow-hidden border-b border-border bg-card"><div className="absolute inset-0 opacity-5"><div className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, currentColor 10px, currentColor 11px)" }} /></div><div className="container mx-auto px-4 py-10 md:py-16"><div className="mx-auto max-w-4xl space-y-6 text-center"><div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary"><Zap className="h-4 w-4" /> DEAL OF THE DAY</div><h1 className="text-3xl font-bold text-foreground md:text-5xl">{deal.title}</h1><div className="flex flex-wrap items-center justify-center gap-4"><span className="text-3xl font-bold text-neon-green">{formatDealPrice(Number(deal.price))}</span>{deal.original_price && Number(deal.original_price) > Number(deal.price) && <span className="text-lg text-muted-foreground line-through">{formatDealPrice(Number(deal.original_price))}</span>}{discount > 0 && <span className="rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground">{discount}% OFF</span>}<span className="rounded-full bg-secondary px-3 py-2 text-sm text-foreground">{deal.store || "Indian Store"}</span></div>{deal.image_url && <img src={deal.image_url} alt={deal.title} className="mx-auto h-48 max-w-full object-contain" />}<Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90"><a href={deal.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Grab This Deal <ArrowRight className="ml-2 h-5 w-5" /></a></Button><p className="text-xs text-muted-foreground">Live deal from the latest Indian deals sync.</p></div></div></section>
}
