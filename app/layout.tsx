import type { Metadata } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
})
const geistMono = Geist_Mono({ 
  subsets: ["latin"],
  variable: '--font-mono'
})

export const metadata: Metadata = {
  title: 'Shatrughan Rawat Loot Deals - Best Prices, Biggest Savings',
  description: 'Find the lowest prices on electronics, gadgets, and tech. Compare prices across Amazon, Flipkart & Reliance Digital. Never miss a loot deal!',
  keywords: 'deals, loot deals, price comparison, amazon deals, flipkart offers, tech deals, electronics',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
        <script
          dangerouslySetInnerHTML={{
            __html: `var cId = '282314';

(function(d, t) {
  var s = document.createElement('script');
  s.type = 'text/javascript';
  s.async = true;
  s.src = (document.location.protocol == 'https:' ? 'https://cdn0.cuelinks.com/js/' : 'http://cdn0.cuelinks.com/js/')  + 'cuelinksv2.js';
  document.getElementsByTagName('body')[0].appendChild(s);
}());`,
          }}
        />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
