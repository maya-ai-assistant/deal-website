"use client"

import { useState, useEffect } from "react"
import { Zap, Clock, ExternalLink, Flame, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { getAmazonSearchUrl, getFlipkartSearchUrl, getMyntraSearchUrl } from "@/lib/affiliate"
import { fetchLiveDeals, getSupabaseConfigStatus, type LiveDeal } from "@/lib/supabase"

const lootDeals = [
  {
    id: 1,
    name: "boAt Airdopes 141",
    image: "🎧",
    currentPrice: 999,
    originalPrice: 4490,
    discount: 78,
    stockLeft: 23,
    totalStock: 100,
    store: "Amazon",
  },
  {
    id: 2,
    name: "Fire-Boltt Phoenix AMOLED",
    image: "⌚",
    currentPrice: 1299,
    originalPrice: 8999,
    discount: 86,
    stockLeft: 8,
    totalStock: 50,
    store: "Flipkart",
  },
  {
    id: 3,
    name: "Noise Buds VS104",
    image: "🎵",
    currentPrice: 799,
    originalPrice: 2999,
    discount: 73,
    stockLeft: 45,
    totalStock: 100,
    store: "Amazon",
  },
]

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price)
}

// Store comparison data
const storeCompare = [
  { key: "amazon", label: "Amazon", color: "#FF9900" },
  { key: "flipkart", label: "Flipkart", color: "#2874F0" },
  { key: "myntra", label: "Myntra", color: "#FF3F6C" },
]

export function LootSection() {
  const [liveDeals, setLiveDeals] = useState<LiveDeal[]>([])
  const [fetchStatus, setFetchStatus] = useState("Loading...")
  const supabaseConfig = getSupabaseConfigStatus()
  const [timeLeft, setTimeLeft] = useState({
    minutes: 30,
    seconds: 0,
  })

  useEffect(() => {
    let cancelled = false
    fetch("/api/deals", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as { deals?: LiveDeal[]; status?: string; error?: string }
        if (!response.ok) {
          throw new Error(result.status || result.error || `HTTP ${response.status}`)
        }
        if (!Array.isArray(result.deals)) {
          throw new Error(result.status || "Invalid deals API response")
        }
        return result
      })
      .then((result) => {
        if (!cancelled) {
          const validDeals = result.deals!.filter((deal) =>
            deal && typeof deal.id === "string" &&
            typeof deal.title === "string" &&
            Number.isFinite(Number(deal.price)) &&
            typeof deal.affiliate_url === "string" &&
            deal.affiliate_url.length > 0
          )
          setLiveDeals(validDeals)
          setFetchStatus(
            result.status?.startsWith("Loaded:")
              ? `Loaded: ${validDeals.length} deals`
              : result.status || `Loaded: ${validDeals.length} deals`
          )
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLiveDeals([])
          setFetchStatus(`Error: ${error instanceof Error ? error.message : String(error)}`)
        }
      })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 }
        } else if (prev.minutes > 0) {
          return { minutes: prev.minutes - 1, seconds: 59 }
        } else {
          // Reset to 30 minutes when timer ends
          return { minutes: 30, seconds: 0 }
        }
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleGrabLoot = (productName: string, store: string) => {
    let url = ""
    if (store === "Amazon") {
      url = getAmazonSearchUrl(productName)
    } else if (store === "Flipkart") {
      url = getFlipkartSearchUrl(productName)
    } else {
      url = getAmazonSearchUrl(productName)
    }
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleCompareClick = (productName: string, store: string) => {
    let url = ""
    switch (store) {
      case "amazon":
        url = getAmazonSearchUrl(productName)
        break
      case "flipkart":
        url = getFlipkartSearchUrl(productName)
        break
      case "myntra":
        url = getMyntraSearchUrl(productName)
        break
    }
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer")
    }
  }

  return (
    <section className="py-8 md:py-12 bg-gradient-to-b from-background to-card">
      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full mb-4 animate-pulse-glow">
            <Flame className="h-6 w-6 animate-shake" />
            <span className="text-xl font-bold">LOOT DEALS</span>
            <Flame className="h-6 w-6 animate-shake" />
          </div>
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mb-4 max-w-2xl rounded-lg border border-border bg-secondary/70 px-3 py-2 text-left text-xs sm:text-sm text-muted-foreground"
          >
            <div>Supabase URL set: <span className="font-semibold text-foreground">{String(supabaseConfig.urlSet)}</span></div>
            <div>Supabase ANON KEY set: <span className="font-semibold text-foreground">{String(supabaseConfig.anonKeySet)}</span></div>
            <div className="break-words">Fetch status: <span className="font-semibold text-foreground">{fetchStatus}</span></div>
          </div>
          
          <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-2">
            Grab Before It&apos;s Gone!
          </h2>
          <p className="text-muted-foreground">
            Lightning deals with limited stock. Act fast!
          </p>
        </div>

        {/* Countdown timer */}
        <div className="flex justify-center mb-8">
          <div className="bg-secondary border border-primary/30 rounded-2xl p-4 md:p-6">
            <div className="flex items-center gap-2 text-primary mb-3 justify-center">
              <Clock className="h-5 w-5" />
              <span className="font-semibold">Deal Expires In</span>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="text-center">
                <div className="bg-primary text-primary-foreground text-3xl md:text-5xl font-bold px-4 md:px-6 py-2 md:py-4 rounded-xl">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </div>
                <span className="text-xs text-muted-foreground mt-1 block">MINUTES</span>
              </div>
              <span className="text-3xl md:text-5xl font-bold text-primary animate-pulse">:</span>
              <div className="text-center">
                <div className="bg-primary text-primary-foreground text-3xl md:text-5xl font-bold px-4 md:px-6 py-2 md:py-4 rounded-xl">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </div>
                <span className="text-xs text-muted-foreground mt-1 block">SECONDS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Loot products */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {liveDeals.map((deal) => {
            const price = Number(deal.price)
            const originalPrice = deal.original_price == null ? null : Number(deal.original_price)
            const discount = originalPrice && originalPrice > price
              ? Math.round(((originalPrice - price) / originalPrice) * 100)
              : null
            return (
              <Card key={`live-${deal.id}`} className="group bg-card border-2 border-primary/50 hover:border-primary transition-all duration-300 overflow-hidden relative">
                <CardContent className="p-0">
                  <div className="relative bg-secondary p-6">
                    {discount !== null && (
                      <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground text-lg font-bold px-3 py-1">
                        {discount}% OFF
                      </Badge>
                    )}
                    {deal.image_url ? (
                      <img src={deal.image_url} alt={deal.title} loading="lazy" className="h-40 w-full object-contain group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="h-40 flex items-center justify-center text-6xl">⚡</div>
                    )}
                  </div>
                  <div className="p-4 space-y-4">
                    <div className="flex justify-center">
                      <Badge variant="secondary" className="font-semibold">{deal.store || "Online Store"}</Badge>
                    </div>
                    <h3 className="font-bold text-lg text-foreground text-center">{deal.title}</h3>
                    <div className="flex items-center justify-center gap-3 flex-wrap">
                      <span className="text-2xl font-bold text-neon-green">{formatPrice(price)}</span>
                      {originalPrice !== null && Number.isFinite(originalPrice) && originalPrice > price && (
                        <span className="text-lg text-muted-foreground line-through">{formatPrice(originalPrice)}</span>
                      )}
                    </div>
                    <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6">
                      <a href={deal.affiliate_url} target="_blank" rel="noopener noreferrer sponsored">
                        <Zap className="mr-2 h-5 w-5" />
                        Grab Deal
                        <ExternalLink className="ml-2 h-5 w-5" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {lootDeals.map((deal) => (
            <Card
              key={deal.id}
              className="group bg-card border-2 border-primary/30 hover:border-primary transition-all duration-300 overflow-hidden relative"
            >
              {/* Urgency banner */}
              {deal.stockLeft < 20 && (
                <div className="absolute top-0 left-0 right-0 bg-destructive text-destructive-foreground text-center text-xs py-1 font-semibold flex items-center justify-center gap-1 z-10">
                  <AlertTriangle className="h-3 w-3" />
                  Only {deal.stockLeft} left!
                </div>
              )}
              
              <CardContent className="p-0">
                {/* Image area */}
                <div className="relative bg-secondary p-6 pt-8">
                  <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground text-lg font-bold px-3 py-1">
                    {deal.discount}% OFF
                  </Badge>
                  
                  <div className="text-8xl text-center py-4 group-hover:scale-110 transition-transform duration-300">
                    {deal.image}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4">
                  <h3 className="font-bold text-lg text-foreground text-center">
                    {deal.name}
                  </h3>
                  
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-2xl font-bold text-neon-green">
                      {formatPrice(deal.currentPrice)}
                    </span>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(deal.originalPrice)}
                    </span>
                  </div>
                  
                  {/* Stock progress */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Stock left</span>
                      <span className="text-primary font-semibold">
                        {deal.stockLeft}/{deal.totalStock}
                      </span>
                    </div>
                    <Progress 
                      value={(deal.stockLeft / deal.totalStock) * 100} 
                      className="h-2 bg-muted"
                    />
                  </div>

                  {/* Compare section */}
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2 text-center">Compare prices:</p>
                    <div className="flex items-center gap-2">
                      {storeCompare.map((store) => (
                        <button
                          key={store.key}
                          onClick={() => handleCompareClick(deal.name, store.key)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-md text-white text-xs font-medium transition-all hover:opacity-80 hover:scale-105"
                          style={{ backgroundColor: store.color }}
                          title={`Search on ${store.label}`}
                        >
                          <span className="truncate">{store.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6 animate-pulse-glow"
                    onClick={() => handleGrabLoot(deal.name, deal.store)}
                  >
                    <Zap className="mr-2 h-5 w-5" />
                    GRAB LOOT
                    <ExternalLink className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View all button */}
        <div className="text-center mt-8">
          <Button 
            size="lg" 
            variant="outline" 
            className="border-primary text-primary hover:bg-primary/10"
            onClick={() => window.open(getAmazonSearchUrl("deals of the day"), "_blank", "noopener,noreferrer")}
          >
            View All Loot Deals
            <ExternalLink className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  )
}
