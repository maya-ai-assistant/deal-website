"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Search, FolderOpen } from "lucide-react"
import { useLiveDeals, getDealDiscount, formatDealPrice } from "@/lib/use-live-deals"
import { dealCategories, getCategoryDeals, getMaxDiscount } from "@/lib/deal-categories"
import { DealCard } from "@/components/deal-card"
import type { LiveDeal } from "@/lib/supabase"

const featuredShelves = ["under-99", "under-199", "under-499", "loot-70", "sarees-ethnic", "earbuds-watches", "beauty-skincare", "mens-grooming", "bags-luggage", "auto-accessories", "fitness-sports", "baby-toys", "viral-gadgets", "shoes-footwear", "mobiles-tech", "home-kitchen"]

export function ProductGrid() {
  const { deals, loading } = useLiveDeals()
  const [query, setQuery] = useState("")
  const [store, setStore] = useState("All")
  const [compare, setCompare] = useState<string | null>(null)
  const [visibleDealCount, setVisibleDealCount] = useState(20)

  const filtered = useMemo(() => deals.filter((deal) => {
    const matchesQuery = `${deal.title} ${deal.category} ${deal.store}`.toLowerCase().includes(query.trim().toLowerCase())
    const matchesStore = store === "All" || deal.store.toLowerCase().includes(store.toLowerCase())
    return matchesQuery && matchesStore
  }), [deals, query, store])

  const folders = dealCategories.map((category) => {
    const items = getCategoryDeals(filtered, category.slug)
    const featured = [...items].filter((item) => Boolean(item.image_url)).sort((a, b) => getDealDiscount(b) - getDealDiscount(a))[0] || [...items].sort((a, b) => getDealDiscount(b) - getDealDiscount(a))[0]
    return { category, items, featured, maxDiscount: getMaxDiscount(items) }
  }).filter((item) => item.items.length > 0).sort((a, b) => {
    const priority = ["under-99", "under-199", "under-499", "loot-70"]
    const ai = priority.indexOf(a.category.slug)
    const bi = priority.indexOf(b.category.slug)
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi)
  })

  const compareDeal = compare ? deals.find((deal) => deal.id === compare) : null
  const compareMatches: LiveDeal[] = compareDeal ? deals.filter((deal) => {
    if (deal.id === compareDeal.id) return true
    const words = compareDeal.title.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2)
    return words.filter((word) => deal.title.toLowerCase().includes(word)).length >= Math.min(2, words.length)
  }).sort((a, b) => Number(a.price) - Number(b.price)) : []

  return (
    <section id="deals" className="py-7 sm:py-10">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold tracking-[0.2em] text-primary">EXPLORE THE BEST OFFERS</p><h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Shop by Category</h2><p className="mt-1 text-sm text-muted-foreground">Browse curated folders, then explore every live deal in its own page.</p></div><p className="text-sm text-muted-foreground">{filtered.length.toLocaleString("en-IN")} live deals</p></div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search deals, brands and products…" className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none focus:border-primary" /></label><select value={store} onChange={(event) => setStore(event.target.value)} className="h-11 rounded-xl border border-border bg-card px-3 text-sm"><option>All</option><option>Amazon</option><option>Flipkart</option><option>Myntra</option><option>AJIO</option><option>Meesho</option></select></div>

        {loading && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Loading deals">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="deal-skeleton h-52 rounded-2xl border border-border p-3"><div className="mb-3 aspect-square rounded-xl bg-white/10" /><div className="mb-2 h-3 w-4/5 rounded bg-white/10" /><div className="mb-4 h-3 w-2/3 rounded bg-white/10" /><div className="h-8 rounded-lg bg-white/10" /></div>)}</div>}
        {!loading && folders.length === 0 && <p className="rounded-2xl border border-dashed border-border py-12 text-center text-muted-foreground">No live deals match this search yet.</p>}

        {!loading && folders.length > 0 && <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {folders.map(({ category, items, featured, maxDiscount }) => <Link key={category.slug} href={`/category/${category.slug}`} className="group overflow-hidden rounded-2xl border border-border bg-card p-2.5 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg sm:p-3">
              <div className="relative flex aspect-[1.35/1] items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                {featured?.image_url ? <img src={featured.image_url} alt={category.title} loading="lazy" className="h-full w-full object-contain p-2 transition-transform group-hover:scale-105" /> : <div className="flex flex-col items-center gap-1 text-slate-400"><FolderOpen className="h-10 w-10" /><span className="text-[10px]">Explore deals</span></div>}
                {maxDiscount > 0 && <span className="absolute bottom-2 left-2 rounded-full bg-red-600 px-2 py-1 text-[10px] font-extrabold text-white">Up to {maxDiscount}% OFF</span>}
              </div>
              <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-extrabold leading-5 sm:text-base">{category.title}</h3>
              <div className="mt-1 flex items-center justify-between gap-2"><span className="text-[11px] text-muted-foreground sm:text-xs">{items.length.toLocaleString("en-IN")}+ Deals</span><ArrowRight className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" /></div>
            </Link>)}
          </div>

          <div className="mt-9 space-y-8 sm:mt-12 sm:space-y-10">
            {(() => { let remainingDeals = visibleDealCount; return featuredShelves.map((slug) => {
              const category = dealCategories.find((item) => item.slug === slug)
              if (!category) return null
              const allShelfDeals = [...getCategoryDeals(filtered, slug)].filter((deal) => Boolean(deal.image_url)).sort((a, b) => getDealDiscount(b) - getDealDiscount(a)).slice(0, 10)
              const shelfDeals = allShelfDeals.slice(0, Math.max(0, remainingDeals))
              remainingDeals -= shelfDeals.length
              if (!shelfDeals.length) return null
              return <section key={slug}>
                <div className="mb-3 flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold tracking-[0.16em] text-primary">TOP PICKS</p><h3 className="text-lg font-extrabold sm:text-xl">{category.title} Deals</h3></div><Link href={`/category/${slug}`} className="flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline sm:text-sm">View All <ArrowRight className="h-4 w-4" /></Link></div>
                <div className="-mx-3 flex gap-2.5 overflow-x-auto px-3 pb-3 sm:mx-0 sm:gap-4 sm:px-0">{shelfDeals.map((deal) => <DealCard key={deal.id} product={deal} onCompare={setCompare} shelf />)}</div>
              </section>
            })})()}
            {filtered.filter((deal) => Boolean(deal.image_url)).length > visibleDealCount && <div className="flex justify-center pt-2"><button type="button" onClick={() => setVisibleDealCount((count) => count + 20)} className="rounded-xl border border-primary/50 px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary/10">Load More Deals</button></div>}
          </div>
        </>}

        {compareDeal && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3" role="dialog" aria-modal="true" aria-label="Compare live prices"><div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl"><div className="mb-4 flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-primary">LIVE PRICE CHECK</p><h3 className="mt-1 text-lg font-bold">{compareDeal.title}</h3></div><button onClick={() => setCompare(null)} className="rounded-lg px-3 py-1 text-xl text-muted-foreground" aria-label="Close comparison">×</button></div><div className="space-y-2">{compareMatches.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"><div><p className="font-semibold">{item.store}</p><p className="text-sm text-neon-green">{formatDealPrice(Number(item.price))} · {getDealDiscount(item)}% off</p></div><a href={item.affiliate_url} target="_blank" rel="noopener noreferrer sponsored" className="text-sm font-bold text-primary">Buy Now →</a></div>)}</div><p className="mt-3 text-xs text-muted-foreground">Matches use shared words in deal titles. Please verify product variants.</p></div></div>}
      </div>
    </section>
  )
}
