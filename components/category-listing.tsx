"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowLeft, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DealCard } from "@/components/deal-card"
import { useLiveDeals, getDealDiscount } from "@/lib/use-live-deals"
import { dealCategories, getCategoryDeals, getDealBrands, getMaxDiscount } from "@/lib/deal-categories"

const stores = ["All", "Amazon", "Flipkart", "Myntra", "AJIO", "Meesho"]
const discountOptions = [{ label: "All discounts", value: 0 }, { label: "50%+ Off", value: 50 }, { label: "70%+ Off", value: 70 }, { label: "80%+ Off", value: 80 }]

export function CategoryListing({ slug }: { slug: string }) {
  const { deals, loading } = useLiveDeals()
  const [brand, setBrand] = useState("All")
  const [store, setStore] = useState("All")
  const [discount, setDiscount] = useState(0)
  const [sort, setSort] = useState("discount")
  const [query, setQuery] = useState("")
  const [compare, setCompare] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(20)
  const category = dealCategories.find((item) => item.slug === slug)
  const categoryDeals = useMemo(() => category ? getCategoryDeals(deals, category.slug) : [], [deals, category])
  const brands = useMemo(() => getDealBrands(categoryDeals), [categoryDeals])
  const maxDiscount = getMaxDiscount(categoryDeals)
  const filtered = useMemo(() => {
    const items = categoryDeals.filter((deal) => {
      const matchesBrand = brand === "All" || deal.title.toLowerCase().includes(brand.toLowerCase())
      const matchesStore = store === "All" || deal.store.toLowerCase().includes(store.toLowerCase())
      const matchesDiscount = getDealDiscount(deal) >= discount
      const matchesQuery = `${deal.title} ${deal.store}`.toLowerCase().includes(query.trim().toLowerCase())
      return matchesBrand && matchesStore && matchesDiscount && matchesQuery
    })
    return items.sort((a, b) => sort === "price" ? Number(a.price) - Number(b.price) : sort === "newest" ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime() : getDealDiscount(b) - getDealDiscount(a))
  }, [categoryDeals, brand, store, discount, sort, query])

  if (!category) return <main className="container mx-auto min-h-[60vh] px-4 py-12"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> Back to Home</Link><h1 className="mt-8 text-2xl font-bold">Category not found</h1></main>

  return <main className="container mx-auto min-h-screen px-3 py-6 sm:px-4 sm:py-10">
    <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Home</Link>
    <header className="mt-5 rounded-3xl border border-border bg-card p-5 sm:p-8">
      <p className="text-xs font-bold tracking-[0.18em] text-primary">SHOP BY CATEGORY</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold sm:text-4xl">{category.title}</h1><p className="mt-2 text-sm text-muted-foreground">{categoryDeals.length.toLocaleString("en-IN")} live deals available</p></div>{maxDiscount > 0 && <span className="rounded-full bg-red-600 px-4 py-2 text-sm font-extrabold text-white">Up to {maxDiscount}% OFF</span>}</div>
    </header>

    <section className="mt-6 space-y-4">
      <label className="relative block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search within this category…" className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none focus:border-primary" /></label>
      <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Brands</p><div className="flex gap-2 overflow-x-auto pb-1">{["All", ...brands].map((item) => <button key={item} onClick={() => setBrand(item)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold ${brand === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{item}</button>)}</div></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Store</p><div className="flex gap-2 overflow-x-auto pb-1">{stores.map((item) => <button key={item} onClick={() => setStore(item)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold ${store === item ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{item}</button>)}</div></div>
        <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Discount</p><div className="flex gap-2 overflow-x-auto pb-1">{discountOptions.map((item) => <button key={item.value} onClick={() => setDiscount(item.value)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold ${discount === item.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{item.label}</button>)}</div></div>
        <div><p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Sort by</p><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 w-full rounded-full border border-border bg-card px-3 text-xs font-semibold sm:min-w-40"><option value="discount">Biggest Discount</option><option value="price">Lowest Price</option><option value="newest">Newest</option></select></div>
      </div>
    </section>

    <div className="mb-4 mt-7 flex items-center justify-between"><h2 className="text-lg font-extrabold">Deals for you</h2><span className="text-xs text-muted-foreground">{filtered.length.toLocaleString("en-IN")} results</span></div>
    {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Loading deals">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="deal-skeleton h-52 rounded-2xl border border-border p-3"><div className="mb-3 aspect-square rounded-xl bg-white/10" /><div className="mb-2 h-3 w-4/5 rounded bg-white/10" /><div className="mb-4 h-3 w-2/3 rounded bg-white/10" /><div className="h-8 rounded-lg bg-white/10" /></div>)}</div> : filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-border py-12 text-center text-muted-foreground">No deals match these filters.</div> : <><div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{filtered.slice(0, visibleCount).map((deal) => <DealCard key={deal.id} product={deal} onCompare={setCompare} />)}</div>{filtered.length > visibleCount && <div className="mt-6 flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => count + 20)} className="rounded-xl border border-primary/50 px-5 py-3 text-sm font-bold text-primary transition-colors hover:bg-primary/10">Load More Deals</button></div>}</>}

    {compare && (() => {
      const selected = categoryDeals.find((deal) => deal.id === compare)
      if (!selected) return null
      const words = selected.title.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2)
      const matches = categoryDeals.filter((deal) => deal.id === selected.id || words.filter((word) => deal.title.toLowerCase().includes(word)).length >= Math.min(2, words.length)).sort((a, b) => Number(a.price) - Number(b.price))
      return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3" role="dialog" aria-modal="true" aria-label="Compare live prices"><div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl"><div className="mb-4 flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-primary">LIVE PRICE CHECK</p><h3 className="mt-1 text-lg font-bold">{selected.title}</h3></div><button onClick={() => setCompare(null)} className="rounded-lg px-3 py-1 text-xl text-muted-foreground" aria-label="Close comparison">×</button></div><div className="space-y-2">{matches.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"><div><p className="font-semibold">{item.store}</p><p className="text-sm text-neon-green">{item.price.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })} · {getDealDiscount(item)}% off</p></div><a href={item.affiliate_url} target="_blank" rel="noopener noreferrer sponsored" className="text-sm font-bold text-primary">Buy Now →</a></div>)}</div><p className="mt-3 text-xs text-muted-foreground">Matches use shared words in deal titles. Verify product variants before purchase.</p></div></div>
    })()}
  </main>
}
