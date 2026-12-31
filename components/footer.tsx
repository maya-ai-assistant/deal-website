"use client"

import { useState } from "react"
import { Zap, Youtube, Instagram, Twitter, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Footer() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState("")
  const [busy, setBusy] = useState(false)

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("")
    setBusy(true)
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || "Subscription could not be completed.")
      setStatus(result.message || "You're subscribed!")
      setEmail("")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <footer className="bg-card border-t border-border">
      <div className="border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold text-foreground">Never Miss a Loot Deal!</h3>
              <p className="text-muted-foreground mt-1">Get price drop alerts directly in your inbox</p>
            </div>
            <form onSubmit={subscribe} className="w-full max-w-md">
              <div className="flex gap-2">
                <Input
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address"
                  className="bg-secondary border-border focus:border-primary"
                />
                <Button type="submit" disabled={busy} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
                  <Send className="h-4 w-4 md:mr-2" />
                  <span className="hidden md:inline">{busy ? "Subscribing…" : "Subscribe"}</span>
                </Button>
              </div>
              {status && <p role="status" aria-live="polite" className="mt-2 text-sm text-muted-foreground">{status}</p>}
            </form>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary"><Zap className="h-6 w-6 text-primary-foreground" /></div>
              <div><span className="font-bold text-foreground">Shatrughan Rawat</span><span className="ml-1 font-bold text-primary">Loot Deals</span></div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Your trusted destination for the best tech deals and price comparisons across India.</p>
            <div className="flex gap-3">
              <Button size="icon" variant="outline" className="border-border hover:border-primary hover:text-primary"><Youtube className="h-5 w-5" /></Button>
              <Button size="icon" variant="outline" className="border-border hover:border-primary hover:text-primary"><Instagram className="h-5 w-5" /></Button>
              <Button size="icon" variant="outline" className="border-border hover:border-primary hover:text-primary"><Twitter className="h-5 w-5" /></Button>
              <Button asChild size="icon" variant="outline" className="border-border hover:border-primary hover:text-primary"><a href="mailto:thakurrawat1992@gmail.com" aria-label="Email thakurrawat1992@gmail.com"><Send className="h-5 w-5" /></a></Button>
            </div>
          </div>
          <div><h4 className="font-semibold text-foreground mb-4">Categories</h4><ul className="space-y-2 text-sm text-muted-foreground"><li><a href="#" className="hover:text-primary transition-colors">Smartphones</a></li><li><a href="#" className="hover:text-primary transition-colors">Laptops</a></li><li><a href="#" className="hover:text-primary transition-colors">TVs</a></li><li><a href="#" className="hover:text-primary transition-colors">Headphones</a></li><li><a href="#" className="hover:text-primary transition-colors">Gaming</a></li></ul></div>
          <div><h4 className="font-semibold text-foreground mb-4">Quick Links</h4><ul className="space-y-2 text-sm text-muted-foreground"><li><a href="#" className="hover:text-primary transition-colors">Today&apos;s Deals</a></li><li><a href="#" className="hover:text-primary transition-colors">Loot Deals</a></li><li><a href="#" className="hover:text-primary transition-colors">Price Comparison</a></li><li><a href="#" className="hover:text-primary transition-colors">Price History</a></li><li><a href="#" className="hover:text-primary transition-colors">Deal Alerts</a></li></ul></div>
          <div><h4 className="font-semibold text-foreground mb-4">Support</h4><ul className="space-y-2 text-sm text-muted-foreground"><li><a href="#" className="hover:text-primary transition-colors">About Us</a></li><li><a href="/contact" className="hover:text-primary transition-colors">Contact</a></li><li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li><li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li><li><a href="#" className="hover:text-primary transition-colors">Affiliate Disclosure</a></li></ul></div>
        </div>
      </div>
      <div className="border-t border-border"><div className="container mx-auto px-4 py-4"><div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground"><div className="text-center md:text-left"><p>© 2026 Shatrughan Rawat Loot Deals. All rights reserved.</p><p className="text-primary mt-1">Created by Shatrughan Rawat</p><p className="mt-1">Contact: <a href="mailto:thakurrawat1992@gmail.com" className="text-foreground underline underline-offset-4 hover:text-primary transition-colors">thakurrawat1992@gmail.com</a></p></div><p>Prices are updated in real-time from Amazon, Flipkart & Reliance Digital.<span className="text-primary ml-1">Affiliate links used.</span></p></div></div></div>
    </footer>
  )
}
