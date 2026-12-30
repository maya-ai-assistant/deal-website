import { Header } from "@/components/header"
import { HeroBanner } from "@/components/hero-banner"
import { LootTicker } from "@/components/loot-ticker"
import { LootSection } from "@/components/loot-section"
import { ProductGrid } from "@/components/product-grid"
import { PriceComparison } from "@/components/price-comparison"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <LootTicker />
      <main>
        <HeroBanner />
        <LootSection />
        <ProductGrid />
        <PriceComparison />
      </main>
      <Footer />
    </div>
  )
}
