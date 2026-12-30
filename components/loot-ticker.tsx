"use client"

import { TrendingDown, Zap, AlertTriangle } from "lucide-react"

const alerts = [
  { product: "iPhone 15", alert: "Lowest price in 30 days!", store: "Amazon" },
  { product: "Samsung S24 Ultra", alert: "Price dropped ₹15,000!", store: "Flipkart" },
  { product: "LG OLED TV", alert: "40% OFF - Loot Deal!", store: "Reliance" },
  { product: "Sony WH-1000XM5", alert: "Back to all-time low!", store: "Amazon" },
  { product: "MacBook Air M3", alert: "₹10,000 instant discount!", store: "Flipkart" },
  { product: "PS5 Slim", alert: "Limited stock alert!", store: "Amazon" },
  { product: "DJI Mini 4 Pro", alert: "Lowest ever price!", store: "Reliance" },
  { product: "Apple Watch Ultra 2", alert: "Price crash alert!", store: "Flipkart" },
]

export function LootTicker() {
  return (
    <div className="bg-secondary border-y border-border overflow-hidden py-2">
      <div className="flex animate-ticker">
        {/* Duplicate alerts for seamless loop */}
        {[...alerts, ...alerts].map((alert, index) => (
          <div
            key={index}
            className="flex items-center gap-2 px-6 shrink-0 border-r border-border"
          >
            <div className="flex items-center gap-1 text-primary">
              {index % 3 === 0 ? (
                <Zap className="h-4 w-4" />
              ) : index % 3 === 1 ? (
                <TrendingDown className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
            </div>
            <span className="font-semibold text-foreground whitespace-nowrap">
              {alert.product}
            </span>
            <span className="text-muted-foreground whitespace-nowrap">
              - {alert.alert}
            </span>
            <span className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground whitespace-nowrap">
              {alert.store}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
