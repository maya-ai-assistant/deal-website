#!/usr/bin/env node
import { createHash } from "node:crypto";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SERVICE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const CHANNEL_ID = "282314";
const API_BASE = "https://scoopdeals.in/wp-json/sdh/v1";
const CATEGORIES = ["electronics", "fashion", "home", "beauty", "mobiles", "appliances", "personal-care", "kitchen", "computers", "accessories"];
const MAX_PAGES_PER_CATEGORY = 3;
const STORE_DOMAINS = {
  "amazon.in": "Amazon", "amazon.com": "Amazon",
  "flipkart.com": "Flipkart", "myntra.com": "Myntra", "ajio.com": "AJIO",
  "meesho.com": "Meesho", "nykaa.com": "Nykaa", "tatacliq.com": "Tata CLiQ",
  "croma.com": "Croma", "reliancedigital.in": "Reliance Digital",
  "jiomart.com": "JioMart", "snapdeal.com": "Snapdeal", "firstcry.com": "FirstCry",
};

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
  if (/[\$€£]|\b(?:USD|EUR|GBP)\b/i.test(text)) return null;

  const match = text.match(/(?:₹|INR|Rs\.?\s*)?\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function normalizeStore(record, targetUrl) {
  const raw = String(firstValue(record, ["store", "merchant", "retailer", "store_name", "merchant_name"]) || "").trim();
  const host = (() => { try { return new URL(targetUrl).hostname.toLowerCase().replace(/^www\\./, ""); } catch { return ""; } })();
  const identity = raw.toLowerCase();
  const aliases = [
    [/amazon/i, "Amazon"], [/flipkart/i, "Flipkart"], [/myntra/i, "Myntra"],
    [/\\bajio\\b/i, "AJIO"], [/meesho/i, "Meesho"], [/nykaa/i, "Nykaa"],
    [/tata\\s*cliq/i, "Tata CLiQ"], [/croma/i, "Croma"],
    [/reliance\\s*digital/i, "Reliance Digital"], [/jiomart/i, "JioMart"],
    [/snapdeal/i, "Snapdeal"], [/firstcry/i, "FirstCry"],
  ];
  for (const [pattern, label] of aliases) if (pattern.test(identity)) return label;
  for (const [domain, label] of Object.entries(STORE_DOMAINS)) {
    if (host === domain || host.endsWith("." + domain)) return label;
  }
  return raw && !/scoopdeals|elite\\.deals/i.test(raw) ? raw.slice(0, 60) : "";
}
async function fetchIndianDeals() {
  const deals = [];
  const seenUrls = new Set();

  for (const category of CATEGORIES) {
    let cursor = null;
    const seenCursors = new Set();
    for (let page = 0; page < MAX_PAGES_PER_CATEGORY; page += 1) {
      const url = new URL(`${API_BASE}/browse`);
      url.searchParams.set("category", category);
      url.searchParams.set("sort", "off");
      if (cursor) url.searchParams.set("cursor", cursor);
      const payload = await fetchJson(url.href);
      const records = unwrapRecord(payload);
      if (!records.length) break;

      for (const record of records) {
        const deal = toDeal(record);
        if (deal && !seenUrls.has(deal.affiliate_url)) {
          seenUrls.add(deal.affiliate_url);
          deals.push(deal);
        }
      }

      const nextCursor = firstValue(payload, ["next_cursor", "nextCursor"]);
      if (!nextCursor || seenCursors.has(String(nextCursor))) break;
      cursor = String(nextCursor);
      seenCursors.add(cursor);
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }
    await new Promise((resolve) => setTimeout(resolve, 1100));
  }
  return deals;
}

