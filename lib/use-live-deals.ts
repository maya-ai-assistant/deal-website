"use client"

import { useEffect, useState } from "react"
import type { LiveDeal } from "@/lib/supabase"

export function useLiveDeals() {
  const [deals, setDeals] = useState<LiveDeal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const response = await fetch("/api/deals", { cache: "no-store" })
        if (!response.ok) throw new Error(`Deals API HTTP ${response.status}`)
        const result = await response.json() as { deals?: LiveDeal[] }
        const active = Array.isArray(result.deals)
          ? result.deals.filter((deal) =>
              deal && deal.is_active === true &&
              typeof deal.id === "string" &&
              typeof deal.title === "string" &&
              Number.isFinite(Number(deal.price)) &&
              Number(deal.price) > 0 &&
              typeof deal.affiliate_url === "string" &&
              /^https?:\\/\\//i.test(deal.affiliate_url)
            )
          : []
        if (!cancelled) setDeals(active)
      } catch {
        if (!cancelled) setDeals([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    const interval = setInterval(load, 5 * 60 * 1000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [])

  return { deals, loading }
}

export function getDealDiscount(deal: LiveDeal) {
  const price = Number(deal.price)
  const original = Number(deal.original_price)
  return Number.isFinite(original) && original > price
    ? Math.round(((original - price) / original) * 100)
    : 0
}

export function formatDealPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value)
}

export function getTopLiveDeal(deals: LiveDeal[]) {
  return [...deals].sort((a, b) =>
    getDealDiscount(b) - getDealDiscount(a) ||
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )[0] || null
}
