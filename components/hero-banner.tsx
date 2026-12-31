"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLiveDeals, getDealDiscount, formatDealPrice } from "@/lib/use-live-deals"

const mobileTerms = ["phone", "mobile", "smartphone", "iphone", "samsung", "oneplus", "redmi", "realme", "iqoo", "vivo", "oppo", "poco", "motorola", "pixel"]

export function HeroBanner() {
  const { deals, loading } = useLiveDeals()
  const slides = useMemo(() => {
    const ranked = [...deals].sort((a, b) => getDealDiscount(b) - getDealDiscount(a))
    const isMobile = (deal: (typeof deals)[number]) => mobileTerms.some((term) => `${deal.title} ${deal.category}`.toLowerCase().includes(term))
    const phones = ranked.filter(isMobile).slice(0, 5)
    const selected = [...phones]
    for (const deal of ranked) {
      if (selected.length >= 5) break
      if (!selected.some((item) => item.id === deal.id)) selected.push(deal)
    }
    return selected
  }, [deals])
  const [active, setActive] = useState(0)
  const [touchStart, setTouchStart] = useState<number | null>(null)

  useEffect(() => {
    if (slides.length < 2) return
    const timer = window.setInterval(() => setActive((index) => (index + 1) % slides.length), 4500)
    return () => window.clearInterval(timer)
  }, [slides.length])

  useEffect(() => {
    if (active >= slides.length) setActive(0)
  }, [active, slides.length])

  if (loading) return <section className="container mx-auto px-4 py-6"><div className="h-64 animate-pulse rounded-3xl bg-card" /></section>
  if (!slides.length) return <section className="container mx-auto px-4 py-10"><div className="rounded-3xl border border-border bg-card p-8 text-center"><p className="font-semibold text-primary">LIVE DEALS</p><h1 className="mt-2 text-3xl font-bold">Fresh deals are on the way</h1><p className="mt-2 text-muted-foreground">New offers appear here after the next live sync.</p></div></section>

  const deal = slides[active]
  const discount = getDealDiscount(deal)
  const isMobileDeal = mobileTerms.some((term) => `${deal.title} ${deal.category}`.toLowerCase().includes(term))
  return (
    <section className="container mx-auto px-3 py-5 sm:px-4 sm:py-8">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-card to-secondary shadow-xl"
        onTouchStart={(event) => setTouchStart(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          if (touchStart === null) return
          const touchEnd = event.changedTouches[0]?.clientX
          if (touchEnd === undefined) return
          const delta = touchEnd - touchStart
          if (delta < -45) setActive((active + 1) % slides.length)
          if (delta > 45) setActive((active - 1 + slides.length) % slides.length)
          setTouchStart(null)
        }}>
        <div className="grid min-h-[300px] items-center gap-5 p-5 sm:p-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10">
          <div className="relative flex h-52 items-center justify-center rounded-2xl bg-white p-3 sm:h-64 md:h-72">
            {deal.image_url ? <img src={deal.image_url} alt={deal.title} className="h-full w-full object-contain p-3" /> : <span className="text-7xl">📱</span>}
            {discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold text-white">{discount}% OFF</span>}
          </div>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-red-500/15 px-3 py-1.5 text-xs font-bold tracking-wide text-red-400"><Zap className="h-3.5 w-3.5" /> {isMobileDeal ? "LIVE MOBILE DEAL" : "LIVE TOP DEAL"}</span>
            <h1 className="mt-4 line-clamp-2 text-2xl font-extrabold leading-tight text-foreground sm:text-3xl md:text-4xl">{deal.title}</h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="text-3xl font-black text-neon-green sm:text-4xl">{formatDealPrice(Number(deal.price))}</span>
              {Number(deal.original_price) > Number(deal.price) && <span className="text-base text-muted-foreground line-through">{formatDealPrice(Number(deal.original_price))}</span>}
              {discount > 0 && <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-400">{discount}% OFF</span>}
            </div>
            <span className="mt-4 inline-flex rounded-full border border-border bg-background/70 px-3 py-1.5 text-sm font-semibold">{deal.store || "Indian Store"}</span>
            <div className="mt-5"><Button asChild size="lg" className="bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"><a href={deal.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Grab Deal <ArrowRight className="h-4 w-4" /></a></Button></div>
          </div>
        </div>
        {slides.length > 1 && <>
          <Button aria-label="Previous deal" size="icon" variant="secondary" onClick={() => setActive((active - 1 + slides.length) % slides.length)} className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full shadow-lg sm:inline-flex"><ArrowLeft /></Button>
          <Button aria-label="Next deal" size="icon" variant="secondary" onClick={() => setActive((active + 1) % slides.length)} className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full shadow-lg sm:inline-flex"><ArrowRight /></Button>
          <div className="flex justify-center gap-2 pb-4">{slides.map((item, index) => <button key={item.id} aria-label={`Show deal ${index + 1}`} onClick={() => setActive(index)} className={`h-2 rounded-full transition-all ${index === active ? "w-7 bg-primary" : "w-2 bg-muted-foreground/40"}`} />)}</div>
        </>}
      </div>
    </section>
  )
}
