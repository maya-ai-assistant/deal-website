"use client"

import { useState } from "react"
import { ArrowRight, TrendingDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatDealPrice, getDealDiscount } from "@/lib/use-live-deals"
import type { LiveDeal } from "@/lib/supabase"

function storeStyle(store: string) {
  const value = store.toLowerCase()
  if (value.includes("amazon")) return "bg-amber-100 text-amber-800"
  if (value.includes("flipkart")) return "bg-blue-100 text-blue-800"
  if (value.includes("myntra")) return "bg-pink-100 text-pink-800"
  if (value.includes("ajio")) return "bg-violet-100 text-violet-800"
  if (value.includes("meesho")) return "bg-fuchsia-100 text-fuchsia-800"
  return "bg-slate-100 text-slate-700"
}

export function DealCard({ product, onCompare, shelf = false }: { product: LiveDeal; onCompare?: (id: string) => void; shelf?: boolean }) {
  const [imageFailed, setImageFailed] = useState(false)
  const discount = getDealDiscount(product)
  const saving = Number(product.original_price) - Number(product.price)
  return (
    <article className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg ${shelf ? "w-[min(68vw,218px)] shrink-0 sm:w-[230px]" : ""}`}>
      <div className="relative m-2 flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-white p-2 sm:m-3">
        {discount > 0 && <span className="absolute left-2 top-2 z-10 rounded-full bg-red-600 px-2 py-1 text-[10px] font-extrabold text-white">{discount}% OFF</span>}
        <span className={`absolute right-2 top-2 z-10 max-w-[48%] truncate rounded-full px-2 py-1 text-[9px] font-bold ${storeStyle(product.store)}`}>{product.store || "Store"}</span>
        {product.image_url && !imageFailed ? <img src={product.image_url} alt={product.title} loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-contain p-3 transition-transform group-hover:scale-105" /> : <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-slate-50 text-slate-400"><span className="text-4xl">🛍️</span><span className="text-[10px]">Image unavailable</span></div>}
      </div>
      <div className="flex flex-1 flex-col p-3 pt-1 sm:p-4 sm:pt-1">
        <h3 title={product.title} className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 sm:min-h-12 sm:text-sm">{product.title}</h3>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1"><span className="text-lg font-extrabold text-neon-green sm:text-xl">{formatDealPrice(Number(product.price))}</span>{Number(product.original_price) > Number(product.price) && <span className="text-[11px] text-muted-foreground line-through">{formatDealPrice(Number(product.original_price))}</span>}</div>
        {discount > 0 && <p className="mt-1 flex items-center gap-1 text-xs font-bold text-emerald-500"><TrendingDown className="h-3 w-3" />({discount}% off)</p>}
        {saving > 0 && <p className="mt-2 w-fit rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-600">You save {formatDealPrice(saving)}</p>}
        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-3">
          <Button asChild className="h-9 bg-amber-400 px-2 text-xs font-bold text-slate-950 hover:bg-amber-300 sm:text-sm"><a href={product.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">Grab Deal <ArrowRight className="h-3.5 w-3.5" /></a></Button>
          <Button size="icon" variant="outline" aria-label={`Compare ${product.title}`} onClick={() => onCompare?.(product.id)} className="h-9 w-9"><span className="text-[10px] font-bold">VS</span></Button>
        </div>
      </div>
    </article>
  )
}
