"use client"

import { ExternalLink, TrendingDown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { getAffiliateLink, getAmazonSearchUrl, getFlipkartSearchUrl, getMyntraSearchUrl } from "@/lib/affiliate"

const products = [
  {
    id: 1,
    name: "Samsung Galaxy S24 Ultra",
    image: "📱",
    currentPrice: 109999,
    originalPrice: 134999,
    discount: 19,
    store: "Amazon",
    rating: 4.5,
    isLoot: true,
  },
  {
    id: 2,
    name: "Sony WH-1000XM5 Headphones",
    image: "🎧",
    currentPrice: 24990,
    originalPrice: 34990,
    discount: 29,
    store: "Flipkart",
    rating: 4.7,
    isLoot: false,
  },
  {
    id: 3,
    name: "MacBook Air M3 13-inch",
    image: "💻",
    currentPrice: 99900,
    originalPrice: 114900,
    discount: 13,
    store: "Amazon",
    rating: 4.8,
    isLoot: false,
  },
  {
    id: 4,
    name: "LG C3 55-inch OLED TV",
    image: "📺",
    currentPrice: 119990,
    originalPrice: 199990,
    discount: 40,
    store: "Reliance Digital",
    rating: 4.6,
    isLoot: true,
  },
  {
    id: 5,
    name: "Apple Watch Ultra 2",
    image: "⌚",
    currentPrice: 79900,
    originalPrice: 89900,
    discount: 11,
    store: "Amazon",
    rating: 4.4,
    isLoot: false,
  },
  {
    id: 6,
    name: "DJI Mini 4 Pro Drone",
    image: "🚁",
    currentPrice: 74000,
    originalPrice: 104000,
    discount: 29,
    store: "Flipkart",
    rating: 4.5,
    isLoot: true,
  },
  {
    id: 7,
    name: "PS5 Slim Digital Edition",
    image: "🎮",
    currentPrice: 39990,
    originalPrice: 49990,
    discount: 20,
    store: "Amazon",
    rating: 4.9,
    isLoot: false,
  },
  {
    id: 8,
    name: "GoPro Hero 12 Black",
    image: "📷",
    currentPrice: 39990,
    originalPrice: 51500,
    discount: 22,
    store: "Reliance Digital",
    rating: 4.3,
    isLoot: false,
  },
  {
    id: 9,
    name: "DJI Mavic 3 Classic Drone",
    image: "🛸",
    currentPrice: 114900,
    originalPrice: 154900,
    discount: 26,
    store: "Amazon",
    rating: 4.7,
    isLoot: true,
  },
  {
    id: 10,
    name: "XGIMI Horizon Pro 4K Projector",
    image: "📽️",
    currentPrice: 149999,
    originalPrice: 199999,
    discount: 25,
    store: "Flipkart",
    rating: 4.6,
    isLoot: false,
  },
  {
    id: 11,
    name: "ASUS ROG Strix G16 Gaming Laptop",
    image: "🎮",
    currentPrice: 134990,
    originalPrice: 179990,
    discount: 25,
    store: "Amazon",
    rating: 4.5,
    isLoot: true,
  },
  {
    id: 12,
    name: "Apple AirPods Pro 2nd Gen",
    image: "🎵",
    currentPrice: 20990,
    originalPrice: 26900,
    discount: 22,
    store: "Reliance Digital",
    rating: 4.8,
    isLoot: false,
  },
]

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price)
}

// Store comparison data with colors
const storeCompare = [
  { key: "amazon", label: "Amazon", color: "#FF9900", bgColor: "bg-[#FF9900]" },
  { key: "flipkart", label: "Flipkart", color: "#2874F0", bgColor: "bg-[#2874F0]" },
  { key: "myntra", label: "Myntra", color: "#FF3F6C", bgColor: "bg-[#FF3F6C]" },
]

export function ProductGrid() {
  const handleDealClick = (product: typeof products[0]) => {
    const affiliateUrl = getAffiliateLink(product.store, product.name)
    window.open(affiliateUrl, "_blank", "noopener,noreferrer")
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
    <section className="py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Hot Deals Right Now
            </h2>
            <p className="text-muted-foreground mt-1">
              Prices updated every 5 minutes
            </p>
          </div>
          <Button 
            variant="outline" 
            className="hidden sm:flex border-primary text-primary hover:bg-primary/10"
            onClick={() => window.open(getAmazonSearchUrl("deals"), "_blank", "noopener,noreferrer")}
          >
            View All Deals
            <ExternalLink className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <Card
              key={product.id}
              className="group bg-card border-border hover:border-primary/50 transition-all duration-300 overflow-hidden"
            >
              <CardContent className="p-0">
                {/* Image area */}
                <div className="relative bg-secondary p-6">
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    <Badge className="bg-primary text-primary-foreground font-bold">
                      {product.discount}% OFF
                    </Badge>
                    {product.isLoot && (
                      <Badge className="bg-neon-green text-background font-bold animate-pulse">
                        LOOT
                      </Badge>
                    )}
                  </div>
                  
                  {/* Store badge */}
                  <Badge
                    variant="outline"
                    className="absolute top-3 right-3 text-xs border-border"
                  >
                    {product.store}
                  </Badge>
                  
                  {/* Product icon */}
                  <div className="text-7xl text-center py-4 group-hover:scale-110 transition-transform duration-300">
                    {product.image}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="text-sm text-muted-foreground">
                      {product.rating}
                    </span>
                  </div>
                  
                  <h3 className="font-semibold text-foreground line-clamp-2 min-h-[3rem]">
                    {product.name}
                  </h3>
                  
                  <div className="flex items-end gap-2">
                    <span className="text-xl font-bold text-neon-green">
                      {formatPrice(product.currentPrice)}
                    </span>
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-sm text-primary">
                    <TrendingDown className="h-4 w-4" />
                    <span>Lowest in 30 days</span>
                  </div>

                  {/* Compare section */}
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">Compare prices:</p>
                    <div className="flex items-center gap-2">
                      {storeCompare.map((store) => (
                        <button
                          key={store.key}
                          onClick={() => handleCompareClick(product.name, store.key)}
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
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 group-hover:animate-pulse-glow"
                    onClick={() => handleDealClick(product)}
                  >
                    Check Deal
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 text-center sm:hidden">
          <Button 
            variant="outline" 
            className="border-primary text-primary hover:bg-primary/10"
            onClick={() => window.open(getAmazonSearchUrl("deals"), "_blank", "noopener,noreferrer")}
          >
            View All Deals
            <ExternalLink className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
