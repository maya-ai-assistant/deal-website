import type { LiveDeal } from "@/lib/supabase"

export type DealCategory = {
  slug: string
  title: string
  shortTitle: string
  description: string
  keywords: string[]
}

export const dealCategories: DealCategory[] = [
  { slug: "under-99", title: "Steal Deals Under ₹99", shortTitle: "Under ₹99", description: "Live deals priced at ₹99 or less", keywords: [] },
  { slug: "under-199", title: "Under ₹199 Store", shortTitle: "Under ₹199", description: "Live deals priced at ₹199 or less", keywords: [] },
  { slug: "under-499", title: "Under ₹499 Store", shortTitle: "Under ₹499", description: "Live deals priced at ₹499 or less", keywords: [] },
  { slug: "loot-70", title: "70%+ OFF Loot Deals", shortTitle: "70%+ OFF Loot", description: "Deals with 70% or more discount", keywords: [] },
  { slug: "sarees-ethnic", title: "Sarees & Ethnic Wear", shortTitle: "Sarees & Ethnic", description: "Traditional styles and ethnic fashion", keywords: ["saree", "sari", "kurti", "kurta", "lehenga", "dupatta", "anarkali", "ethnic", "salwar"] },
  { slug: "earbuds-watches", title: "Earbuds & Smartwatches", shortTitle: "Earbuds & Watches", description: "Audio, wearables and Bluetooth essentials", keywords: ["earbuds", "tws", "neckband", "headphone", "smartwatch", "bluetooth", "speaker", "boat", "noise", "fire-boltt", "hammer", "boult"] },
  { slug: "beauty-skincare", title: "Beauty & Skincare", shortTitle: "Beauty & Skincare", description: "Skincare, beauty and personal care essentials", keywords: ["serum", "cream", "lipstick", "makeup", "face wash", "shampoo", "skincare", "collagen", "biotin", "sunscreen", "moisturizer", "vitamin", "calcium", "capsule", "supplement"] },
  { slug: "mens-grooming", title: "Men's Grooming & Perfumes", shortTitle: "Men's Grooming", description: "Trimmers, fragrances and grooming essentials", keywords: ["trimmer", "shaver", "beard", "perfume", "deodorant", "body spray", "attar", "grooming"] },
  { slug: "bags-luggage", title: "Bags & Luggage", shortTitle: "Bags & Luggage", description: "Backpacks, handbags and travel luggage", keywords: ["backpack", "handbag", "trolley", "luggage", "wallet", "duffle", "purse", "laptop bag"] },
  { slug: "auto-accessories", title: "Bike & Car Accessories", shortTitle: "Auto Accessories", description: "Useful accessories for cars and bikes", keywords: ["car", "bike", "helmet", "dashcam", "tyre", "wiper", "seat cover", "mobile holder"] },
  { slug: "fitness-sports", title: "Fitness & Sports", shortTitle: "Fitness & Sports", description: "Workout, yoga and sports essentials", keywords: ["gym", "yoga", "dumbbell", "protein", "shaker", "badminton", "cricket", "bottle"] },
  { slug: "baby-toys", title: "Kids, Toys & Baby", shortTitle: "Kids, Toys & Baby", description: "Toys, baby care and kids essentials", keywords: ["baby", "diaper", "toy", "kids", "stroller", "puzzle", "teddy"] },
  { slug: "men-women-fashion", title: "Men & Women Fashion", shortTitle: "Fashion", description: "Everyday styles for everyone", keywords: ["clothing-apparel", "clothing", "apparel", "fashion", "shirt", "t-shirt", "jeans", "dress", "topwear", "bottomwear", "jacket", "hoodie", "trouser"] },
  { slug: "shoes-footwear", title: "Shoes & Footwear", shortTitle: "Footwear", description: "Shoes, sneakers and sandals", keywords: ["shoes", "shoe", "footwear", "sneaker", "sandal", "slipper", "boots", "heels", "flip-flop"] },
  { slug: "mobiles-tech", title: "Mobiles & Tech", shortTitle: "Mobiles & Tech", description: "Smartphones and computing", keywords: [] },
  { slug: "viral-gadgets", title: "Viral & Unique Gadgets", shortTitle: "Viral Gadgets", description: "Trending mini gadgets, desk finds and clever accessories", keywords: ["drone", "quadcopter", "camera", "tripod", "ring light", "led light", "strip light", "projector", "mini fan", "massager", "humidifier", "blender", "keychain", "gadget", "laser", "night lamp", "desk lamp", "smart plug", "gimbal"] },
  { slug: "electronics-gadgets", title: "Electronics & Gadgets", shortTitle: "Electronics", description: "Audio, accessories and smart gadgets", keywords: ["electronics", "charger", "power bank", "gaming", "tv", "television"] },
  { slug: "watches-bags", title: "Watches & Bags", shortTitle: "Watches & Bags", description: "Watches, handbags and travel gear", keywords: ["watch", "watches", "bag", "bags", "handbag", "wallet", "luggage", "backpack", "sunglasses", "jewellery", "jewelry"] },
  { slug: "home-kitchen", title: "Home & Kitchen", shortTitle: "Home & Kitchen", description: "Make your home work beautifully", keywords: ["home-goods-furniture", "home", "kitchen", "furniture", "decor", "bedding", "cookware", "dinnerware", "storage", "furnishing"] },
  { slug: "beauty-personal-care", title: "Beauty & Personal Care", shortTitle: "Beauty & Care", description: "Beauty, skincare and grooming", keywords: ["health-beauty", "beauty", "personal care", "skincare", "skin care", "makeup", "cosmetic", "grooming", "hair care", "perfume", "fragrance"] },
  { slug: "appliances", title: "Appliances", shortTitle: "Appliances", description: "Useful appliances for everyday life", keywords: ["appliances", "refrigerator", "washing machine", "air conditioner", "microwave", "mixer", "grinder", "vacuum", "fan", "cooler"] },
  { slug: "grocery-essentials", title: "Grocery & Essentials", shortTitle: "Grocery", description: "Daily needs and household essentials", keywords: ["grocery", "groceries", "essentials", "food", "beverage", "snack", "staple", "household", "cleaning", "detergent"] },
  { slug: "toys-baby", title: "Toys & Baby", shortTitle: "Toys & Baby", description: "Playtime and baby essentials", keywords: ["toy", "toys", "baby", "infant", "newborn", "diaper", "feeding", "stroller", "kids", "children"] },
  { slug: "others", title: "Others", shortTitle: "Others", description: "More deals worth discovering", keywords: [] },
]

export function getDealCategory(deal: Pick<LiveDeal, "title" | "category">): DealCategory {
  const raw = String(deal.category || "").toLowerCase().replace(/[_/-]+/g, " ").trim()
  const title = String(deal.title || "").toLowerCase()
  const source = (raw + " " + title).replace(/[^a-z0-9]+/g, " ").trim()
  const has = (terms: string[]) => terms.some((term) => {
    const phrase = term.toLowerCase().trim().split(/\s+/).join("\\s+")
    return new RegExp(String.raw`\b${phrase}\b`, "i").test(source)
  })
  const categoryIs = (terms: string[]) => terms.some((term) => {
    const phrase = term.toLowerCase().replace(/-/g, " ").trim().split(/\s+/).join("\\s+")
    return new RegExp(String.raw`\b${phrase}\b`, "i").test(raw)
  })

  const shoeCare = has(["shoe cleaner", "shoe cleaning", "shoe wipes", "shoe polish", "shoe brush", "shoe care"])
  if (!shoeCare && has(["shoes", "shoe", "footwear", "sneaker", "sneakers", "sandal", "sandals", "slipper", "slippers", "boots", "heels", "flip flop"])) return dealCategories.find((item) => item.slug === "shoes-footwear")!

  if (categoryIs(["automotive"])) return dealCategories.find((item) => item.slug === "auto-accessories")!
  if (has(["helmet", "dashcam", "tyre", "wiper", "seat cover", "car charger", "car vacuum", "car perfume", "car cover", "bike cover", "bike holder", "mobile holder", "riding gloves", "automotive"])) return dealCategories.find((item) => item.slug === "auto-accessories")!

  if (has(["dumbbell", "yoga mat", "resistance band", "shaker", "whey protein", "gym glove", "skipping rope", "cricket", "badminton", "football", "treadmill"])) return dealCategories.find((item) => item.slug === "fitness-sports")!

  const healthSignals = ["vitamin", "calcium", "collagen", "capsule", "supplement", "biotin", "skin", "hair", "medicine", "omega 3"]
  const tabletHealth = has(["tablet", "tablets"]) && has(healthSignals)
  if (tabletHealth || has(healthSignals) || categoryIs(["health", "health-beauty", "beauty", "personal-care"])) return dealCategories.find((item) => item.slug === "beauty-skincare")!

  if (has(["drone", "quadcopter", "camera", "tripod", "ring light", "led light", "strip light", "projector", "mini fan", "massager", "humidifier", "blender", "keychain", "gadget", "laser", "night lamp", "desk lamp", "smart plug", "gimbal"])) return dealCategories.find((item) => item.slug === "viral-gadgets")!
  if (has(["trimmer", "shaver", "beard", "perfume", "deodorant", "body spray", "attar", "grooming"])) return dealCategories.find((item) => item.slug === "mens-grooming")!
  if (has(["earbuds", "tws", "neckband", "headphone", "smartwatch", "bluetooth", "speaker", "boat", "noise", "fire boltt", "hammer", "boult"])) return dealCategories.find((item) => item.slug === "earbuds-watches")!
  if (has(["saree", "sari", "kurti", "kurta", "lehenga", "dupatta", "anarkali", "ethnic", "salwar"])) return dealCategories.find((item) => item.slug === "sarees-ethnic")!
  if (has(["backpack", "handbag", "trolley", "luggage", "wallet", "duffle", "purse", "laptop bag"])) return dealCategories.find((item) => item.slug === "bags-luggage")!
  if (has(["baby", "diaper", "toy", "kids", "stroller", "puzzle", "teddy"])) return dealCategories.find((item) => item.slug === "baby-toys")!
  if (has(["phone", "iphone", "smartphone", "samsung", "oneplus", "redmi", "realme", "iqoo", "vivo", "oppo", "poco", "motorola", "pixel", "ipad", "android tablet"])) return dealCategories.find((item) => item.slug === "mobiles-tech")!

  for (const category of dealCategories.filter((item) =>
    item.keywords.length > 0 &&
    !["shoes-footwear", "auto-accessories", "fitness-sports", "beauty-skincare", "viral-gadgets"].includes(item.slug)
  )) {
    if (categoryIs(category.keywords) || has(category.keywords)) return category
  }
  return dealCategories.find((item) => item.slug === "others")!
}

export function getCategoryDeals(deals: LiveDeal[], slug: string): LiveDeal[] {
  if (slug === "under-99") return deals.filter((deal) => Number(deal.price) > 0 && Number(deal.price) <= 99)
  if (slug === "under-199") return deals.filter((deal) => Number(deal.price) <= 199 && Number(deal.price) > 0)
  if (slug === "under-499") return deals.filter((deal) => Number(deal.price) <= 499 && Number(deal.price) > 0)
  if (slug === "loot-70") return deals.filter((deal) => {
    const price = Number(deal.price)
    const mrp = Number(deal.original_price)
    return mrp > price && mrp > 0 && Math.round(((mrp - price) / mrp) * 100) >= 70
  })
  return deals.filter((deal) => getDealCategory(deal).slug === slug)
}

export function getMaxDiscount(deals: LiveDeal[]): number {
  return deals.reduce((max, deal) => {
    const price = Number(deal.price)
    const mrp = Number(deal.original_price)
    const discount = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0
    return Math.max(max, discount)
  }, 0)
}

export function getDealBrands(deals: LiveDeal[]): string[] {
  const known = ["Campus", "Puma", "Adidas", "Nike", "Bata", "Asian", "Skechers", "Reebok", "Woodland", "Libas", "Biba", "Aurelia", "Jockey", "Levi's", "Roadster", "H&M", "Zara", "Allen Solly", "Peter England", "boAt", "Noise", "Fire-Boltt", "Samsung", "Apple", "OnePlus", "Redmi", "Realme", "Vivo", "Oppo", "Lenovo", "Dell", "Sony", "LG", "Philips", "Prestige", "Bajaj", "Havells", "Titan", "Fastrack", "Casio", "Wildcraft", "Skybags"]
  const titles = deals.map((deal) => " " + deal.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ")
  return known.filter((brand) => {
    const needle = " " + brand.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " "
    return titles.some((title) => title.includes(needle))
  }).slice(0, 18)
}
