"use client"

import { useMemo, useState } from "react"
import { ArrowRight, Search, TrendingDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLiveDeals, getDealDiscount, formatDealPrice } from "@/lib/use-live-deals"

const stores = ["All", "Amazon", "Flipkart", "Myntra", "AJIO", "Meesho"]
type SortMode = "discount" | "price" | "latest"

function storeStyle(store: string) {
  const value = store.toLowerCase()
  if (value.includes("amazon")) return "bg-amber-500/15 text-amber-300"
  if (value.includes("flipkart")) return "bg-blue-500/15 text-blue-300"
  if (value.includes("myntra")) return "bg-pink-500/15 text-pink-300"
  if (value.includes("ajio")) return "bg-violet-500/15 text-violet-300"
  if (value.includes("meesho")) return "bg-fuchsia-500/15 text-fuchsia-300"
  return "bg-secondary text-foreground"
}

export function ProductGrid() {
  const { deals, loading } = useLiveDeals()
  const [query, setQuery] = useState("")
  const [store, setStore] = useState("All")
  const [sort, setSort] = useState<SortMode>("discount")
  const [compare, setCompare] = useState<string | null>(null)
  const products = useMemo(() => {
    const filtered = deals.filter((deal) => {
      const matchesQuery = `${deal.title} ${deal.category} ${deal.store}`.toLowerCase().includes(query.toLowerCase())
      const matchesStore = store === "All" || deal.store.toLowerCase().includes(store.toLowerCase())
      return matchesQuery && matchesStore
    })
    return filtered.sort((a, b) => sort === "price" ? Number(a.price) - Number(b.price) : sort === "latest" ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime() : getDealDiscount(b) - getDealDiscount(a))
  }, [deals, query, sort, store])

  return <section id="deals" className="py-8 sm:py-12"><div className="container mx-auto px-3 sm:px-4">
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold tracking-[0.2em] text-primary">CURATED FOR YOU</p><h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Live Loot Deals</h2><p className="mt-1 text-sm text-muted-foreground">Fresh prices from active store offers.</p></div><div className="text-sm text-muted-foreground">{products.length} deals found</div></div>
    <div className="mb-4 flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search phones, brands, products…" className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none focus:border-primary" /></label><select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="h-11 rounded-xl border border-border bg-card px-3 text-sm"><option value="discount">Biggest Discount</option><option value="price">Lowest Price</option><option value="latest">Latest</option></select></div>
    <div className="mb-5 flex gap-2 overflow-x-auto pb-1">{stores.map((item) => <button key={item} onClick={() => setStore(item)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${store === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>{item}</button>)}</div>
    {loading && <p className="py-10 text-center text-muted-foreground">Loading live products…</p>}
    {!loading && products.length === 0 && <p className="py-10 text-center text-muted-foreground">No matching live deals found.</p>}
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{products.map((product) => {
      const discount = getDealDiscount(product)
      const saving = Number(product.original_price) - Number(product.price)
      return <article key={product.id} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl">
        <div className="relative m-2 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white p-2 sm:m-3">{discount > 0 && <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-1 text-[10px] font-extrabold text-white sm:text-xs">{discount}% OFF</span>}<span className={`absolute right-2 top-2 z-10 max-w-[48%] truncate rounded-full px-2 py-1 text-[9px] font-bold sm:text-[10px] ${storeStyle(product.store)}`}>{product.store || "Store"}</span>{product.image_url ? <img src={product.image_url} alt={product.title} loading="lazy" className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105" /> : <span className="text-5xl">🛍️</span>}</div>
        <div className="flex flex-1 flex-col p-3 pt-1 sm:p-4 sm:pt-1"><h3 className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 text-foreground sm:min-h-12 sm:text-sm">{product.title}</h3><div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-lg font-extrabold text-neon-green sm:text-xl">{formatDealPrice(Number(product.price))}</span>{Number(product.original_price) > Number(product.price) && <span className="text-[11px] text-muted-foreground line-through">{formatDealPrice(Number(product.original_price))}</span>}</div>{discount > 0 && <p className="mt-1 flex items-center gap-1 text-xs font-bold text-emerald-400"><TrendingDown className="h-3 w-3" />{discount}% off</p>}{saving > 0 && <p className="mt-2 w-fit rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-300">You save {formatDealPrice(saving)}</p>}<div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-3"><Button asChild className="h-9 bg-amber-400 px-2 text-xs font-bold text-slate-950 hover:bg-amber-300 sm:text-sm"><a href={product.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Grab Deal <ArrowRight className="h-3.5 w-3.5" /></a></Button><Button size="icon" variant="outline" aria-label={`Compare ${product.title}`} onClick={() => setCompare(product.id)} className="h-9 w-9"><span className="text-[10px] font-bold">VS</span></Button></div></div>
      </article>
    })}</div>
    {compare && (() => { const selected = deals.find((deal) => deal.id === compare); if (!selected) return null; const words = selected.title.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2); const matches = deals.filter((deal) => deal.id === selected.id || words.filter((word) => deal.title.toLowerCase().includes(word)).length >= Math.min(2, words.length)).sort((a, b) => Number(a.price) - Number(b.price)); const best = matches[0]; return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3" role="dialog" aria-modal="true" aria-label="Compare live prices"><div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl"><div className="mb-4 flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-primary">LIVE PRICE CHECK</p><h3 className="mt-1 text-lg font-bold">{selected.title}</h3></div><button onClick={() => setCompare(null)} className="rounded-lg px-3 py-1 text-xl text-muted-foreground hover:bg-secondary" aria-label="Close comparison">×</button></div><div className="space-y-2">{matches.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"><div><p className="font-semibold">{item.store}</p><p className="text-sm text-neon-green">{formatDealPrice(Number(item.price))} · {getDealDiscount(item)}% off</p>{item.id === best?.id && <span className="mt-1 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-400">Lowest Price · Best Deal</span>}</div><Button asChild size="sm" className="bg-amber-400 font-bold text-slate-950 hover:bg-amber-300"><a href={item.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Buy Now →</a></Button></div>)}</div><p className="mt-3 text-xs text-muted-foreground">Matches are based on shared words in live deal titles; verify product variants before purchase.</p></div></div> })()}
  </div></section>
}
