#!/usr/bin/env node
import { createHash } from "node:crypto";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const CHANNEL_ID = "282314";
const API_BASE = "https://scoopdeals.in/wp-json/sdh/v1";
const FALLBACK_CATEGORIES = ["electronics", "fashion", "home", "beauty", "mobiles", "appliances", "personal-care", "kitchen", "computers", "accessories", "camera-photo", "tools", "home-improvement", "toy-games", "outdoors-sports", "automotive"];
const REQUIRED_CATEGORIES = ["camera-photo", "electronics", "tools", "home-improvement", "toy-games", "outdoors-sports", "automotive"];
const MAX_PAGES_PER_CATEGORY = 10;
const STORE_DOMAINS = {
  "amazon.in": "Amazon", "amazon.com": "Amazon",
  "flipkart.com": "Flipkart", "myntra.com": "Myntra", "ajio.com": "AJIO",
  "meesho.com": "Meesho", "nykaa.com": "Nykaa", "tatacliq.com": "Tata CLiQ",
  "croma.com": "Croma", "reliancedigital.in": "Reliance Digital",
  "jiomart.com": "JioMart", "snapdeal.com": "Snapdeal", "firstcry.com": "FirstCry"
};

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY GitHub Secret.");
}

function stableId(url) {
  const hex = createHash("sha256").update(url).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const value = hex.join("");
  return value.slice(0, 8) + "-" + value.slice(8, 12) + "-" + value.slice(12, 16) + "-" + value.slice(16, 20) + "-" + value.slice(20);
}

function firstValue(record, keys) {
  for (const key of keys) {
    const value = record && record[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
}

function parseInrPrice(record, keys) {
  const raw = firstValue(record, keys);
  if (raw === null) return null;
  const currency = String(firstValue(record, ["currency", "price_currency", "currency_code"]) || "").toUpperCase();
  const valueText = String(raw).trim();
  if (currency && currency !== "INR" && currency !== "₹" && currency !== "RS") return null;
  if (/[$€£]|\b(?:USD|EUR|GBP)\b/i.test(valueText)) return null;
  const match = valueText.match(/(?:₹|INR|Rs\.?\s*)?\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function normalizeStore(record, targetUrl) {
  const raw = String(firstValue(record, ["store", "merchant", "retailer", "store_name", "merchant_name"]) || "").trim();
  let host = "";
  try { host = new URL(targetUrl).hostname.toLowerCase().replace(/^www\./, ""); } catch {}
  const aliases = [
    [/amazon/i, "Amazon"], [/flipkart/i, "Flipkart"], [/myntra/i, "Myntra"],
    [/\bajio\b/i, "AJIO"], [/meesho/i, "Meesho"], [/nykaa/i, "Nykaa"],
    [/tata\s*cliq/i, "Tata CLiQ"], [/croma/i, "Croma"],
    [/reliance\s*digital/i, "Reliance Digital"], [/jiomart/i, "JioMart"],
    [/snapdeal/i, "Snapdeal"], [/firstcry/i, "FirstCry"]
  ];
  for (const pair of aliases) if (pair[0].test(raw)) return pair[1];
  for (const domain of Object.keys(STORE_DOMAINS)) {
    if (host === domain || host.endsWith("." + domain)) return STORE_DOMAINS[domain];
  }
  return raw && !/scoopdeals|elite\.deals/i.test(raw) ? raw.slice(0, 60) : "";
}

function unwrapRecord(payload) {
  if (Array.isArray(payload)) return payload;
  const keys = ["deals", "items", "results", "products", "offers", "records", "data"];
  for (const key of keys) {
    const value = payload && payload[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      for (const nested of keys) {
        if (Array.isArray(value[nested])) return value[nested];
        if (value[nested] && typeof value[nested] === "object") {
          for (const deeper of ["deals", "items", "results", "products"]) {
            if (Array.isArray(value[nested][deeper])) return value[nested][deeper];
          }
        }
      }
    }
  }
  return [];
}

function getNextCursor(payload) {
  return firstValue(payload, ["next_cursor", "nextCursor", "next_page_cursor"]) ||
    firstValue(payload && payload.pagination, ["next_cursor", "nextCursor", "next"]) ||
    firstValue(payload && payload.meta, ["next_cursor", "nextCursor"]);
}

function toDeal(record, stats) {
  const title = String(firstValue(record, ["title", "name", "product_name"]) || "").replace(/\s+/g, " ").trim();
  const targetUrl = String(firstValue(record, [
    "store_url", "product_url", "merchant_url", "affiliate_url", "outbound_url",
    "buy_url", "merchant_link", "product_link", "retailer_url", "store_link", "link", "url", "deal_url"
  ]) || "").trim();
  if (!title) { stats.missingTitle += 1; return null; }
  if (!targetUrl) { stats.missingOrRejectedUrl += 1; return null; }

  let parsedUrl;
  try { parsedUrl = new URL(targetUrl); } catch { stats.missingOrRejectedUrl += 1; return null; }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) { stats.missingOrRejectedUrl += 1; return null; }
  if (/(^|\\.)scoopdeals\\.in$/i.test(parsedUrl.hostname)) {
    stats.missingOrRejectedUrl += 1;
    stats.scoopdealsDomainRejected += 1;
    return null;
  }

  const rawCurrency = String(firstValue(record, ["currency", "price_currency", "currency_code"]) || "").toUpperCase();
  if (rawCurrency && rawCurrency !== "INR" && rawCurrency !== "₹" && rawCurrency !== "RS") { stats.invalidCurrency += 1; return null; }
  const price = parseInrPrice(record, ["price", "deal_price", "current_price", "sale_price"]);
  if (!price) { stats.missingOrInvalidPrice += 1; return null; }
  const store = normalizeStore(record, parsedUrl.href);
  if (!store) { stats.missingOrUnknownMerchant += 1; return null; }

  const originalPrice = parseInrPrice(record, ["list_price", "original_price", "mrp", "was_price"]);
  const image = firstValue(record, ["image_url", "image", "thumbnail", "photo"]);
  const category = String(firstValue(record, ["category", "category_name", "category_slug"]) || "General").slice(0, 80);
  return {
    id: stableId(parsedUrl.href),
    title: title,
    price: price,
    original_price: originalPrice && originalPrice > price ? originalPrice : null,
    store: store,
    image_url: typeof image === "string" && /^https?:\/\//i.test(image) ? image : null,
    category: category,
    affiliate_url: "https://linksredirect.com/?cid=" + CHANNEL_ID + "&source=linkkit&url=" + encodeURIComponent(parsedUrl.href),
    is_active: true
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "DealWebsiteSync/1.0 (+https://github.com/maya-ai-assistant/deal-website)",
      accept: "application/json"
    },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("Scoopdeals API HTTP " + response.status + ": " + url);
  return response.json();
}

async function fetchCategories() {
  try {
    const payload = await fetchJson(API_BASE + "/categories");
    const rows = Array.isArray(payload) ? payload :
      Array.isArray(payload && payload.categories) ? payload.categories :
      Array.isArray(payload && payload.data) ? payload.data :
      Array.isArray(payload && payload.items) ? payload.items :
      Array.isArray(payload && payload.results) ? payload.results : [];
    const slugs = rows.map((row) => {
      if (typeof row === "string") return row;
      return firstValue(row, ["slug", "category_slug", "value", "name", "id"]);
    }).filter((value) => typeof value === "string" && /^[a-z0-9-]+$/i.test(value));
    const categories = Array.from(new Set([...(slugs.length ? slugs : FALLBACK_CATEGORIES), ...REQUIRED_CATEGORIES]));
    console.log("Category discovery: " + slugs.length + " API categories; syncing " + categories.length + ": " + categories.join(", "));
    return categories;
  } catch (error) {
    console.warn("Category discovery failed; using configured Indian shopping categories:", error.message);
    console.log("Fallback categories: " + FALLBACK_CATEGORIES.join(", "));
    return FALLBACK_CATEGORIES;
  }
}

async function fetchIndianDeals() {
  const deals = [];
  const stats = { totalRawItemsFetched: 0, missingTitle: 0, missingOrRejectedUrl: 0, scoopdealsDomainRejected: 0, missingOrInvalidPrice: 0, invalidCurrency: 0, missingOrUnknownMerchant: 0 };
  let sampleItemsLogged = 0;
  const categories = await fetchCategories();
  const seenAffiliateUrls = new Set();

  for (const category of categories) {
    let cursor = null;
    const seenCursors = new Set();
    for (let page = 0; page < MAX_PAGES_PER_CATEGORY; page += 1) {
      const url = new URL(API_BASE + "/browse");
      url.searchParams.set("category", category);
      url.searchParams.set("sort", "off");
      if (cursor) url.searchParams.set("cursor", cursor);

      const payload = await fetchJson(url.href);
      const records = unwrapRecord(payload);
      if (!records.length) break;

      for (const record of records) {
        stats.totalRawItemsFetched += 1;
        if (sampleItemsLogged < 2) {
          console.log("Scoopdeals raw sample item " + (sampleItemsLogged + 1) + " (complete JSON):");
          console.log(JSON.stringify(record, null, 2));
          sampleItemsLogged += 1;
        }
        const deal = toDeal(record, stats);
        if (deal && !seenAffiliateUrls.has(deal.affiliate_url)) {
          seenAffiliateUrls.add(deal.affiliate_url);
          deals.push(deal);
        }
      }

      const nextCursor = getNextCursor(payload);
      if (!nextCursor || seenCursors.has(String(nextCursor))) break;
      cursor = String(nextCursor);
      seenCursors.add(cursor);
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
  console.log("DEAL PARSER DEBUG SUMMARY");
  console.log("Total raw items fetched: " + stats.totalRawItemsFetched);
  console.log("Skipped — missing title: " + stats.missingTitle);
  console.log("Skipped — missing/rejected URL: " + stats.missingOrRejectedUrl + " (Scoopdeals domain: " + stats.scoopdealsDomainRejected + ")");
  console.log("Skipped — missing/invalid price: " + stats.missingOrInvalidPrice);
  console.log("Skipped — invalid currency: " + stats.invalidCurrency);
  console.log("Skipped — missing/unknown merchant: " + stats.missingOrUnknownMerchant);
  console.log("Total usable deals parsed: " + deals.length);
  return deals;
}

async function main() {
  const discovered = await fetchIndianDeals();
  console.log("Fetched " + discovered.length + " valid Indian INR deals across categories.");

  const unique = Array.from(new Map(discovered.map((deal) => [deal.affiliate_url, deal])).values());
  if (!unique.length) {
    console.error("SYNC FAILED: 0 usable deals were parsed. Check API response fields, merchant URLs, INR price fields and category payload. No database insert was attempted.");
    process.exitCode = 1;
    return;
  }

  const existingUrls = new Set();
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const existingResponse = await fetch(
      SUPABASE_URL + "/rest/v1/deals?select=affiliate_url&order=id.asc",
      {
        headers: {
          apikey: SERVICE_KEY,
          Authorization: "Bearer " + SERVICE_KEY,
          Range: offset + "-" + (offset + pageSize - 1),
          "Range-Unit": "items"
        },
        signal: AbortSignal.timeout(20000)
      }
    );
    if (!existingResponse.ok) {
      throw new Error("Supabase duplicate check failed: " + existingResponse.status + " " + await existingResponse.text());
    }
    const existingRows = await existingResponse.json();
    for (const row of existingRows) if (row.affiliate_url) existingUrls.add(row.affiliate_url);
    if (existingRows.length < pageSize) break;
  }
  console.log("Supabase duplicate check scanned " + existingUrls.size + " existing affiliate URLs.");
  const fresh = unique.filter((deal) => !existingUrls.has(deal.affiliate_url));

  if (!fresh.length) {
    console.log("No new deals. Checked " + unique.length + "; all were already present.");
    return;
  }

  const insertResponse = await fetch(SUPABASE_URL + "/rest/v1/deals", {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: "Bearer " + SERVICE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(fresh),
    signal: AbortSignal.timeout(30000)
  });
  if (!insertResponse.ok) {
    throw new Error("Supabase insert failed: " + insertResponse.status + " " + await insertResponse.text());
  }
  console.log("Inserted " + fresh.length + " new deals; skipped " + (unique.length - fresh.length) + " duplicates.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
