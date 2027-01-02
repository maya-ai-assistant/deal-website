"use client"

import { useEffect, useState } from "react"
import type { LiveDeal } from "@/lib/supabase"

const DEALS_CACHE_KEY = "deal-website:live-deals:v1"

function isValidDeal(deal: unknown): deal is LiveDeal {
  if (!deal || typeof deal !== "object") return false
  const item = deal as Partial<LiveDeal>
  return item.is_active === true &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) > 0 &&
    typeof item.affiliate_url === "string" &&
    (item.affiliate_url.startsWith("https://") || item.affiliate_url.startsWith("http://"))
}

function readCachedDeals(): LiveDeal[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(DEALS_CACHE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValidDeal) : []
  } catch {
    return []
  }
}

export function useLiveDeals() {
  // Read cached deals immediately after hydration, before starting the network refresh.
  const [deals, setDeals] = useState<LiveDeal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cached = readCachedDeals()
    if (cached.length > 0) {
      setDeals(cached)
      setLoading(false)
    }

    let cancelled = false
    let inFlight = false

    const load = async () => {
      if (inFlight) return
      inFlight = true
      try {
        const response = await fetch("/api/deals", { cache: "no-store" })
        if (!response.ok) throw new Error(`Deals API HTTP ${response.status}`)
        const result = await response.json() as { deals?: unknown }
        const active = Array.isArray(result.deals) ? result.deals.filter(isValidDeal) : []
        if (!cancelled) {
          setDeals(active)
          try {
            window.localStorage.setItem(DEALS_CACHE_KEY, JSON.stringify(active))
          } catch {
            // Storage can be unavailable or full; live deals still render normally.
          }
        }
      } catch {
        // Keep cached deals visible when the network/API is temporarily unavailable.
      } finally {
        inFlight = false
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    const interval = window.setInterval(() => void load(), 5 * 60 * 1000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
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
