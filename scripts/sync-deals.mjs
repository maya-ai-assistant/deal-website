#!/usr/bin/env node
import { createHash } from "node:crypto";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const CHANNEL_ID = "282314";
const DEFAULT_FEEDS = ["https://elite.deals/feed.xml"];
const FEED_URLS = (process.env.DEALS_FEED_URLS || DEFAULT_FEEDS.join(","))
  .split(",").map((url) => url.trim()).filter(Boolean);

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY GitHub Secret.");
}

function decodeXml(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .trim();
}

function tag(block, names) {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = block.match(new RegExp(`<(?:[\\w.-]+:)?${escaped}\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?${escaped}\\s*>`, "i"));
    if (match) return decodeXml(match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  }
  return "";
}

function attribute(block, names) {
  for (const name of names) {
    const match = block.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, "i"));
    if (match) return decodeXml(match[1]);
  }
  return "";
}

function extractPrice(text) {
  const match = text.match(/(?:₹|INR|Rs\.?|\$)\s*([\d,]+(?:\.\d{1,2})?)/i)
    || text.match(/(?:price|deal price|now)\s*[:=-]?\s*([\d,]+(?:\.\d{1,2})?)/i);
  return match ? Number(match[1].replace(/,/g, "")) : null;
}

function wrapCuelinks(url) {
  return `https://linksredirect.com/?cid=${CHANNEL_ID}&source=linkkit&url=${encodeURIComponent(url)}`;
}

function stableId(url) {
  const hex = createHash("sha256").update(url).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const value = hex.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function parseItems(xml, feedUrl) {
  const blocks = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2]);
  return blocks.map((block) => {
    const title = tag(block, ["title"]);
    const link = tag(block, ["link"]) || attribute(block, ["href"]);
    const description = tag(block, ["encoded", "description", "summary", "content"]);
    const combined = `${title} ${description}`;
    const rawUrl = link || attribute(block, ["url"]);
    let imageUrl = tag(block, ["thumbnail", "image"]);
    if (!imageUrl) imageUrl = attribute(block, ["url"]);
    if (!imageUrl) {
      const image = block.match(/<img\b[^>]*src=["']([^"']+)["']/i);
      if (image) imageUrl = decodeXml(image[1]);
    }
    const enclosure = block.match(/<(?:\w+:)?enclosure\b([^>]*)\/?\s*>/i);
    if (!imageUrl && enclosure) {
      const type = attribute(enclosure[1], ["type"]);
      if (type.startsWith("image/")) imageUrl = attribute(enclosure[1], ["url"]);
    }

    const priceText = tag(block, ["price", "salePrice", "dealPrice"]);
    const originalText = tag(block, ["original_price", "originalPrice", "mrp", "listPrice"]);
    const price = extractPrice(priceText) ?? extractPrice(combined);
    const originalPrice = extractPrice(originalText)
      ?? (/(?:mrp|was|list price|original price)\s*[:=-]?\s*(?:₹|INR|Rs\.?|\$)?\s*[\d,]+/i.test(combined)
        ? extractPrice(combined.match(/(?:mrp|was|list price|original price)[^\d₹$]{0,20}(?:₹|INR|Rs\.?|\$)?\s*[\d,]+/i)?.[0] || "")
        : null);

    let parsedUrl;
    try { parsedUrl = new URL(rawUrl, feedUrl); } catch { return null; }
    if (!/^https?:$/.test(parsedUrl.protocol) || !title || !price || !Number.isFinite(price) || price <= 0) return null;

    const store = tag(block, ["store", "merchant", "brand"])
      || (/amazon/i.test(parsedUrl.hostname) ? "Amazon" : /flipkart/i.test(parsedUrl.hostname) ? "Flipkart" : parsedUrl.hostname.replace(/^www\./, ""));
    const category = tag(block, ["category", "subject"]) || "General";
    const cleanTitle = title.replace(/\s+/g, " ").trim();
    return {
      id: stableId(parsedUrl.href),
      title: cleanTitle,
      price,
      original_price: originalPrice && originalPrice > price ? originalPrice : null,
      store,
      image_url: imageUrl || null,
      category,
      affiliate_url: wrapCuelinks(parsedUrl.href),
      is_active: true,
    };
  }).filter(Boolean);
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "DealWebsiteSync/1.0 (+https://github.com/maya-ai-assistant/deal-website)", accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8" },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Feed HTTP ${response.status}: ${url}`);
  return response.text();
}

async function main() {
  const discovered = [];
  for (const feedUrl of FEED_URLS) {
    try {
      const xml = await fetchText(feedUrl);
      const items = parseItems(xml, feedUrl);
      console.log(`Fetched ${items.length} usable deals from ${feedUrl}`);
      discovered.push(...items);
    } catch (error) {
      console.error(`Feed failed: ${feedUrl}: ${error.message}`);
    }
  }

  const unique = [...new Map(discovered.map((deal) => [deal.affiliate_url, deal])).values()];
  if (!unique.length) {
    console.log("No valid priced deals found; nothing to insert.");
    return;
  }

  const existingResponse = await fetch(
    `${SUPABASE_URL}/rest/v1/deals?select=affiliate_url&limit=10000`,
    { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` }, signal: AbortSignal.timeout(20000) },
  );
  if (!existingResponse.ok) throw new Error(`Supabase duplicate check failed: ${existingResponse.status} ${await existingResponse.text()}`);
  const existingRows = await existingResponse.json();
  const existingUrls = new Set(existingRows.map((row) => row.affiliate_url));
  const fresh = unique.filter((deal) => !existingUrls.has(deal.affiliate_url));

  if (!fresh.length) {
    console.log(`No new deals. Checked ${unique.length}; all were already present.`);
    return;
  }

  const insertResponse = await fetch(`${SUPABASE_URL}/rest/v1/deals`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(fresh),
    signal: AbortSignal.timeout(30000),
  });
  if (!insertResponse.ok) throw new Error(`Supabase insert failed: ${insertResponse.status} ${await insertResponse.text()}`);
  console.log(`Inserted ${fresh.length} new deals; skipped ${unique.length - fresh.length} duplicates.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
