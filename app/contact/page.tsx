import type { Metadata } from "next"
import { Mail } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"

const CONTACT_EMAIL = "thakurrawat1992@gmail.com"

export const metadata: Metadata = {
  title: "Contact - Shatrughan Rawat Loot Deals",
  description: `Get in touch with Shatrughan Rawat Loot Deals. Email us at ${CONTACT_EMAIL} for deal tips, corrections, partnerships, or feedback.`,
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="mx-auto max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wider text-primary">Contact</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground text-balance md:text-5xl">
            Get in touch with us
          </h1>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Spotted a price that&apos;s changed, found a better loot deal, or want to work with us?
            Email is the fastest way to reach us — we read every message.
          </p>

          <div className="mt-8 rounded-xl border border-border bg-card p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary">
                <Mail className="h-6 w-6 text-primary-foreground" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">Email us at</p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-1 block break-all text-xl font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary transition-colors md:text-2xl"
                >
                  {CONTACT_EMAIL}
                </a>
                <p className="mt-2 text-sm text-muted-foreground">
                  We usually reply within 1-2 business days.
                </p>
              </div>
            </div>
            <div className="mt-6">
              <Button
                asChild
                size="lg"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto"
              >
                <a href={`mailto:${CONTACT_EMAIL}`}>
                  <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                  Send an email
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-secondary p-4">
              <h2 className="text-sm font-semibold text-foreground">Deal corrections</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Let us know if a price or link looks off so we can fix it fast.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary p-4">
              <h2 className="text-sm font-semibold text-foreground">Partnerships</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Brands and sellers are welcome to reach out about collaborations.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary p-4">
              <h2 className="text-sm font-semibold text-foreground">Feedback</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Ideas to make the site more useful? We&apos;d love to hear them.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
