// Affiliate configuration for Shatrughan Rawat Loot Deals
export const AFFILIATE_CONFIG = {
  amazon: {
    tag: "shatrughanvlo-21",
    baseUrl: "https://www.amazon.in",
    searchUrl: "https://www.amazon.in/s",
  },
  flipkart: {
    affId: "shatrughanvlo",
    baseUrl: "https://www.flipkart.com",
    searchUrl: "https://www.flipkart.com/search",
  },
  myntra: {
    affId: "shatrughanvlo",
    baseUrl: "https://www.myntra.com",
    searchUrl: "https://www.myntra.com",
  },
  relianceDigital: {
    baseUrl: "https://www.reliancedigital.in",
    searchUrl: "https://www.reliancedigital.in/search",
  },
  // Cuelinks/EarnKaro deep link wrapper (optional integration)
  cuelinks: {
    enabled: true,
    baseUrl: "https://linksredirect.com/?cid=YOUR_CUELINKS_ID&source=linkkit&url=",
  },
}

// Generate Amazon search URL with affiliate tag
export function getAmazonSearchUrl(query: string): string {
  const encodedQuery = encodeURIComponent(query)
  return `${AFFILIATE_CONFIG.amazon.searchUrl}?k=${encodedQuery}&tag=${AFFILIATE_CONFIG.amazon.tag}`
}

// Generate Flipkart search URL with affiliate tracking
export function getFlipkartSearchUrl(query: string): string {
  const encodedQuery = encodeURIComponent(query)
  return `${AFFILIATE_CONFIG.flipkart.searchUrl}?q=${encodedQuery}&affid=${AFFILIATE_CONFIG.flipkart.affId}`
}

// Generate Myntra search URL
export function getMyntraSearchUrl(query: string): string {
  const encodedQuery = encodeURIComponent(query.replace(/\s+/g, "-"))
  return `${AFFILIATE_CONFIG.myntra.searchUrl}/${encodedQuery}`
}

// Generate Reliance Digital search URL
export function getRelianceDigitalSearchUrl(query: string): string {
  const encodedQuery = encodeURIComponent(query)
  return `${AFFILIATE_CONFIG.relianceDigital.searchUrl}?q=${encodedQuery}:relevance`
}

// Wrap any URL with Cuelinks for auto-affiliate conversion
export function wrapWithCuelinks(url: string): string {
  if (!AFFILIATE_CONFIG.cuelinks.enabled) return url
  return `${AFFILIATE_CONFIG.cuelinks.baseUrl}${encodeURIComponent(url)}`
}

// Get all comparison URLs for a product
export function getComparisonUrls(productName: string) {
  return {
    amazon: getAmazonSearchUrl(productName),
    flipkart: getFlipkartSearchUrl(productName),
    myntra: getMyntraSearchUrl(productName),
    relianceDigital: getRelianceDigitalSearchUrl(productName),
  }
}

// Auto-affiliate any product URL based on store
export function getAffiliateLink(store: string, productName: string): string {
  const storeLower = store.toLowerCase()
  
  if (storeLower.includes("amazon")) {
    return getAmazonSearchUrl(productName)
  } else if (storeLower.includes("flipkart")) {
    return getFlipkartSearchUrl(productName)
  } else if (storeLower.includes("myntra")) {
    return getMyntraSearchUrl(productName)
  } else if (storeLower.includes("reliance")) {
    return getRelianceDigitalSearchUrl(productName)
  }
  
  // Default to Amazon search
  return getAmazonSearchUrl(productName)
}

// Store logos and info
export const STORE_INFO = {
  amazon: {
    name: "Amazon",
    logo: "🛒",
    color: "#FF9900",
  },
  flipkart: {
    name: "Flipkart",
    logo: "🛍️",
    color: "#2874F0",
  },
  myntra: {
    name: "Myntra",
    logo: "👗",
    color: "#FF3F6C",
  },
  relianceDigital: {
    name: "Reliance",
    logo: "🏪",
    color: "#E31837",
  },
}
