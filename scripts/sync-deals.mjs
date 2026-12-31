#!/usr/bin/env node
import { createHash } from "node:crypto";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\\/+$/, "");
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const CHANNEL_ID = "282314";
const API_BASE = "https://scoopdeals.in/wp-json/sdh/v1";
const BROWSE_URL = `${API_BASE}/browse?sort=off`;
const MAX_PAGES = 10;

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY GitHub Secret.");
}

function stableId(url) {
  const hex = createHash("sha256").update(url).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const value = hex.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function firstValue(record, keys) {
  for (const key of keys) {
    const value = record?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
}

function parseInrPrice(record, keys) {
  const raw = firstValue(record, keys);
  if (raw === null) return null;

  const currency = String(firstValue(record, ["currency", "price_currency", "currency_code"]) || "").toUpperCase();
  const text = String(raw).trim();
  // Scoopdeals India documents all deal prices in INR. Explicit non-INR markers are rejected.
  if (currency && currency !== "INR" && currency !== "₹" && currency !== "RS" && currency !== "IN") return null;
  if (/[\\$€£]|\\b(?:USD|EUR|GBP)\\b/i.test(text)) return null;

  const match = text.match(/(?:₹|INR|Rs\\.?\\s*)?\\s*([\\d,]+(?:\\.\\d{1,2})?)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function normalizeStore(record, targetUrl) {
  const raw = String(firstValue(record, ["store", "merchant", "retailer", "store_name", "merchant_name"]) || "").trim();
  const host = (() => { try { return new URL(targetUrl).hostname.toLowerCase().replace(/^www\\./, ""); } catch { return ""; } })();
  const identity = `${raw} ${host}`.toLowerCase();

  if (/amazon\\.(?:in|com)/.test(identity) || /amazon/.test(raw.toLowerCase())) return "Amazon";
  if (/flipkart\\.com/.test(identity) || /flipkart/.test(raw.toLowerCase())) return "Flipkart";
  if (/myntra\\.com/.test(identity) || /myntra/.test(raw.toLowerCase())) return "Myntra";
  if (/ajio\\.com/.test(identity) || /\\bajio\\b/.test(raw.toLowerCase())) return "AJIO";
  if (raw && !/scoopdeals|elite\\.deals/i.test(raw)) return raw.slice(0, 60);

  // Never display a feed/API hostname as the merchant badge.
  if (host.endsWith("amazon.in")) return "Amazon";
  if (host.endsWith("flipkart.com")) return "Flipkart";
  if (host.endsWith("myntra.com")) return "Myntra";
  if (host.endsWith("ajio.com")) return "AJIO";
  return "";
}

function unwrapRecord(payload) {
  if (Array.isArray(payload)) return payload;
  for (const key of ["deals", "items", "results", "data"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
    if (payload?.[key] && typeof payload[key] === "object") {
      for (const nested of ["deals", "items", "results"]) {
        if (Array.isArray(payload[key][nested])) return payload[key][nested];
      }
    }
  }
  return [];
}

function toDeal(record) {
  const title = String(firstValue(record, ["title", "name", "product_name"]) || "").replace(/\\s+/g, " ").trim();
  const targetUrl = String(firstValue(record, [
    "store_url", "product_url", "merchant_url", "affiliate_url", "outbound_url", "link", "url", "deal_url"
  ]) || "").trim();
  if (!title || !targetUrl) return null;

  let parsedUrl;
  try { parsedUrl = new URL(targetUrl); } catch { return null; }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) return null;
  if (/scoopdeals\\.in$/i.test(parsedUrl.hostname)) return null;

  const price = parseInrPrice(record, ["price", "deal_price", "current_price", "sale_price"]);
  if (!price) return null;

  const store = normalizeStore(record, parsedUrl.href);
  if (!store) return null;

  const originalPrice = parseInrPrice(record, ["list_price", "original_price", "mrp", "was_price"]);
  const image = firstValue(record, ["image_url", "image", "thumbnail", "photo"]);
  const category = String(firstValue(record, ["category", "category_name", "category_slug"]) || "General").slice(0, 80);

  return {
    id: stableId(parsedUrl.href),
    title,
    price,
    original_price: originalPrice && originalPrice > price ? originalPrice : null,
    store,
    image_url: typeof image === "string" && /^https?:\\/\\//i.test(image) ? image : null,
    category,
    affiliate_url: `https://linksredirect.com/?cid=${CHANNEL_ID}&source=linkkit&url=${encodeURIComponent(parsedUrl.href)}`,
    is_active: true,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "DealWebsiteSync/1.0 (+https://github.com/maya-ai-assistant/deal-website)",
      accept: "application/json",
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Scoopdeals API HTTP ${response.status}: ${url}`);
  return response.json();
}

async function fetchIndianDeals() {
  const deals = [];
  const seenCursors = new Set();
  let cursor = null;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL(BROWSE_URL);
    if (cursor) url.searchParams.set("cursor", cursor);
    const payload = await fetchJson(url.href);
    const records = unwrapRecord(payload);
    if (!records.length) break;

    for (const record of records) {
      const deal = toDeal(record);
      if (deal) deals.push(deal);
    }

    const nextCursor = firstValue(payload, ["next_cursor", "nextCursor"]);
    if (!nextCursor || seenCursors.has(String(nextCursor))) break;
    cursor = String(nextCursor);
    seenCursors.add(cursor);

    // Scoopdeals requests a gentle rate of about one request per second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
  return deals;
}

async function main() {
  const discovered = await fetchIndianDeals();
  console.log(`Fetched ${discovered.length} valid Indian INR deals from Scoopdeals API.`);

  const unique = [...new Map(discovered.map((deal) => [deal.affiliate_url, deal])).values()];
  if (!unique.length) {
    console.log("No valid INR deals with a supported Indian store link found; nothing to insert.");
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
