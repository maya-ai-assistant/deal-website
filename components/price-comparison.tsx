"use client"

import { ExternalLink, Check, ArrowRight, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getAmazonSearchUrl, getFlipkartSearchUrl, getRelianceDigitalSearchUrl } from "@/lib/affiliate"

const comparisonProducts = [
  {
    id: 1,
    name: "iPhone 15 Pro 256GB",
    image: "📱",
    prices: {
      amazon: 134900,
      flipkart: 136999,
      reliance: 139900,
    },
    lowestStore: "amazon",
  },
  {
    id: 2,
    name: "Samsung 65\" Neo QLED TV",
    image: "📺",
    prices: {
      amazon: 164990,
      flipkart: 169990,
      reliance: 159990,
    },
    lowestStore: "reliance",
  },
  {
    id: 3,
    name: "MacBook Pro 14\" M3 Pro",
    image: "💻",
    prices: {
      amazon: 199900,
      flipkart: 204900,
      reliance: 199900,
    },
    lowestStore: "amazon",
  },
  {
    id: 4,
    name: "Dyson V15 Detect Vacuum",
    image: "🧹",
    prices: {
      amazon: 62900,
      flipkart: 64990,
      reliance: 61990,
    },
    lowestStore: "reliance",
  },
]

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price)
}

const storeColors = {
  amazon: "bg-orange-500",
  flipkart: "bg-blue-500",
  reliance: "bg-red-500",
}

const storeNames = {
  amazon: "Amazon",
  flipkart: "Flipkart",
  reliance: "Reliance Digital",
}

function getStoreAffiliateUrl(store: string, productName: string): string {
  switch (store) {
    case "amazon":
      return getAmazonSearchUrl(productName)
    case "flipkart":
      return getFlipkartSearchUrl(productName)
    case "reliance":
      return getRelianceDigitalSearchUrl(productName)
    default:
      return getAmazonSearchUrl(productName)
  }
}

export function PriceComparison() {
  const handleBuyClick = (store: string, productName: string) => {
    const url = getStoreAffiliateUrl(store, productName)
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleCompareMore = () => {
    window.open(getAmazonSearchUrl("electronics"), "_blank", "noopener,noreferrer")
  }

  return (
    <section className="py-8 md:py-12 bg-card border-y border-border">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">
            PRICE COMPARISON
          </Badge>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Compare Prices Across Stores
          </h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            We compare prices from Amazon, Flipkart & Reliance Digital so you always get the best deal
          </p>
        </div>

        {/* Mobile view - cards */}
        <div className="md:hidden space-y-4">
          {comparisonProducts.map((product) => (
            <Card key={product.id} className="bg-secondary border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{product.image}</span>
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {(Object.keys(product.prices) as Array<keyof typeof product.prices>).map((store) => (
                  <button
                    key={store}
                    onClick={() => handleBuyClick(store, product.name)}
                    className={\`w-full flex items-center justify-between p-3 rounded-lg transition-all hover:scale-[1.02] \${
                      product.lowestStore === store
                        ? "bg-primary/10 border border-primary/30"
                        : "bg-muted hover:bg-muted/80"
                    }\`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={\`w-2 h-2 rounded-full \${storeColors[store]}\`} />
                      <span className="text-sm font-medium">{storeNames[store]}</span>
                      {product.lowestStore === store && (
                        <Crown className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={\`font-bold \${
                        product.lowestStore === store ? "text-neon-green" : "text-foreground"
                      }\`}>
                        {formatPrice(product.prices[store])}
                      </span>
                      {product.lowestStore === store && (
                        <span className="bg-primary text-primary-foreground h-7 px-2 text-xs rounded-md flex items-center">
                          Buy
                        </span>
                      )}
                      <ExternalLink className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop view - table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 text-muted-foreground font-medium">
                  Product
                </th>
                <th className="text-center py-4 px-4">
                  <div className="flex items-center justify-center gap-2">
                    <div className={\`w-3 h-3 rounded-full \${storeColors.amazon}\`} />
                    <span className="text-foreground font-semibold">Amazon</span>
                  </div>
                </th>
                <th className="text-center py-4 px-4">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-foreground font-semibold">Flipkart</span>
                  </div>
                </th>
                <th className="text-center py-4 px-4">
                  <div className="flex items-center justify-center gap-2">
                    <div className={\`w-3 h-3 rounded-full \${storeColors.reliance}\`} />
                    <span className="text-foreground font-semibold">Reliance Digital</span>
                  </div>
                </th>
                <th className="text-center py-4 px-4 text-muted-foreground font-medium">
                  Best Deal
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonProducts.map((product) => {
                const lowestPrice = Math.min(...Object.values(product.prices))
                return (
                  <tr key={product.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{product.image}</span>
                        <span className="font-medium text-foreground">{product.name}</span>
                      </div>
                    </td>
                    <td className="text-center py-4 px-4">
                      <button
                        onClick={() => handleBuyClick("amazon", product.name)}
                        className="group inline-flex items-center gap-1 hover:text-primary transition-colors"
                      >
                        <span className={\`font-semibold \${
                          product.lowestStore === "amazon" ? "text-neon-green" : "text-foreground group-hover:text-primary"
                        }\`}>
                          {formatPrice(product.prices.amazon)}
                        </span>
                        {product.lowestStore === "amazon" && (
                          <Check className="h-4 w-4 text-neon-green" />
                        )}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>
                    <td className="text-center py-4 px-4">
                      <button
                        onClick={() => handleBuyClick("flipkart", product.name)}
                        className="group inline-flex items-center gap-1 hover:text-primary transition-colors"
                      >
                        <span className={\`font-semibold \${
                          product.lowestStore === "flipkart" ? "text-neon-green" : "text-foreground group-hover:text-primary"
                        }\`}>
                          {formatPrice(product.prices.flipkart)}
                        </span>
                        {product.lowestStore === "flipkart" && (
                          <Check className="h-4 w-4 text-neon-green" />
                        )}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>
                    <td className="text-center py-4 px-4">
                      <button
                        onClick={() => handleBuyClick("reliance", product.name)}
                        className="group inline-flex items-center gap-1 hover:text-primary transition-colors"
                      >
                        <span className={\`font-semibold \${
                          product.lowestStore === "reliance" ? "text-neon-green" : "text-foreground group-hover:text-primary"
                        }\`}>
                          {formatPrice(product.prices.reliance)}
                        </span>
                        {product.lowestStore === "reliance" && (
                          <Check className="h-4 w-4 text-neon-green" />
                        )}
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>
                    <td className="text-center py-4 px-4">
                      <Button
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => handleBuyClick(product.lowestStore, product.name)}
                      >
                        Buy at {formatPrice(lowestPrice)}
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="text-center mt-8">
          <Button
            variant="outline"
            className="border-primary text-primary hover:bg-primary/10"
            onClick={handleCompareMore}
          >
            Compare More Products
            <ExternalLink className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
