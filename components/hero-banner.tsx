"use client"

import { Zap, ArrowRight, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getAmazonSearchUrl } from "@/lib/affiliate"

export function HeroBanner() {
  const handleGrabDeal = () => {
    const affiliateUrl = getAmazonSearchUrl("iPhone 15 Pro Max")
    window.open(affiliateUrl, "_blank", "noopener,noreferrer")
  }

  const handleCompare = () => {
    const affiliateUrl = getAmazonSearchUrl("iPhone 15 Pro Max")
    window.open(affiliateUrl, "_blank", "noopener,noreferrer")
  }

  return (
    <section className="relative overflow-hidden bg-card border-b border-border">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            currentColor 10px,
            currentColor 11px
          )`
        }} />
      </div>
      
      <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Content */}
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary border border-primary/20">
              <Zap className="h-4 w-4" />
              DEAL OF THE DAY
              <Timer className="h-4 w-4 ml-2" />
            </div>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground text-balance">
              Apple iPhone 15 Pro Max
              <span className="block text-primary mt-2">at Lowest Price Ever!</span>
            </h1>
            
            <div className="flex items-center justify-center lg:justify-start gap-4">
              <div className="text-center">
                <span className="text-3xl md:text-4xl font-bold text-neon-green">₹1,24,999</span>
                <span className="block text-muted-foreground line-through">₹1,59,900</span>
              </div>
              <div className="h-16 w-px bg-border" />
              <div className="text-center">
                <span className="text-3xl md:text-4xl font-bold text-primary">22% OFF</span>
                <span className="block text-muted-foreground">You save ₹34,901</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Button 
                size="lg" 
                className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 animate-pulse-glow"
                onClick={handleGrabDeal}
              >
                Grab This Deal
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary text-primary hover:bg-primary/10"
                onClick={handleCompare}
              >
                Compare Prices
              </Button>
            </div>
            
            <p className="text-sm text-muted-foreground">
              * Price verified 2 minutes ago - Available on Amazon
            </p>
          </div>
          
          {/* Product Image */}
          <div className="relative">
            <div className="absolute -inset-4 bg-primary/20 rounded-3xl blur-3xl" />
            <div className="relative bg-secondary rounded-2xl p-8 border border-border">
              <div className="aspect-square flex items-center justify-center">
                <div className="relative">
                  {/* Product mockup */}
                  <div className="w-48 h-96 md:w-56 md:h-[28rem] bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-[3rem] border-4 border-zinc-700 shadow-2xl flex items-center justify-center">
                    <div className="w-40 h-80 md:w-48 md:h-96 bg-gradient-to-br from-primary/30 via-purple-500/20 to-blue-500/20 rounded-[2.5rem] flex items-center justify-center">
                      <span className="text-4xl font-bold text-foreground/50">iPhone</span>
                    </div>
                  </div>
                  {/* Discount badge */}
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-primary rounded-full flex items-center justify-center animate-pulse-glow">
                    <span className="text-lg font-bold text-primary-foreground">22%<br/>OFF</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
