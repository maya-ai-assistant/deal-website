"use client"

import { useState, type FormEvent } from "react"
import { Search, Menu, X, Zap, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getAmazonSearchUrl } from "@/lib/affiliate"

const categories = [
  "Smartphones",
  "Laptops",
  "TVs",
  "Headphones",
  "Cameras",
  "Gaming",
  "Home Appliances",
  "Wearables",
]

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Redirect to Amazon search with affiliate tag
      const affiliateUrl = getAmazonSearchUrl(searchQuery.trim())
      window.open(affiliateUrl, "_blank", "noopener,noreferrer")
    }
  }

  const handleCategoryClick = (category: string) => {
    const affiliateUrl = getAmazonSearchUrl(category)
    window.open(affiliateUrl, "_blank", "noopener,noreferrer")
    setIsMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      {/* Top announcement bar */}
      <div className="bg-primary px-4 py-1.5 text-center text-sm font-medium text-primary-foreground">
        <span className="flex items-center justify-center gap-2">
          <Zap className="h-4 w-4" />
          FLASH SALE LIVE! Up to 80% OFF on Electronics
          <Zap className="h-4 w-4" />
        </span>
      </div>

      <div className="container mx-auto px-4">
        {/* Main header */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-bold text-foreground">Shatrughan Rawat</span>
              <span className="ml-1 text-lg font-bold text-primary">Loot Deals</span>
            </div>
          </a>

          {/* Search bar - hidden on mobile, visible on md+ */}
          <form onSubmit={handleSearch} className="hidden flex-1 max-w-xl md:flex">
            <div className="relative w-full flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search for deals on phones, laptops, TVs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 bg-secondary border-border focus:border-primary focus:ring-primary"
                />
              </div>
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
                <Search className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Search</span>
              </Button>
            </div>
          </form>

          {/* Desktop Categories */}
          <nav className="hidden lg:flex items-center gap-1">
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-secondary">
              Categories
              <ChevronDown className="ml-1 h-4 w-4" />
            </Button>
            <Button variant="ghost" className="text-muted-foreground hover:text-foreground hover:bg-secondary">
              Today&apos;s Deals
            </Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 animate-pulse-glow">
              <Zap className="mr-1 h-4 w-4" />
              LOOT
            </Button>
          </nav>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile search - visible on mobile */}
        <form onSubmit={handleSearch} className="pb-3 md:hidden">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search deals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 bg-secondary border-border"
              />
            </div>
            <Button type="submit" size="icon" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* Category bar - desktop */}
        <div className="hidden md:flex items-center gap-2 pb-2 overflow-x-auto scrollbar-hide">
          {categories.map((category) => (
            <Button
              key={category}
              variant="ghost"
              size="sm"
              onClick={() => handleCategoryClick(category)}
              className="shrink-0 text-sm text-muted-foreground hover:text-primary hover:bg-secondary"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-border bg-background">
          <div className="container mx-auto px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant="outline"
                  size="sm"
                  onClick={() => handleCategoryClick(category)}
                  className="justify-start text-muted-foreground hover:text-primary hover:border-primary"
                >
                  {category}
                </Button>
              ))}
            </div>
            <div className="flex gap-2 pt-2 border-t border-border">
              <Button variant="outline" className="flex-1">
                Today&apos;s Deals
              </Button>
              <Button className="flex-1 bg-primary text-primary-foreground">
                <Zap className="mr-1 h-4 w-4" />
                LOOT
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
