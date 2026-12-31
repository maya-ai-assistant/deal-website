import type { LiveDeal } from "@/lib/supabase"

export type DealCategory = {
  slug: string
  title: string
  shortTitle: string
  description: string
  keywords: string[]
}

export const dealCategories: DealCategory[] = [
  { slug: "sarees-ethnic-wear", title: "Sarees & Ethnic Wear", shortTitle: "Sarees & Ethnic", description: "Traditional styles and ethnic fashion", keywords: ["saree", "sari", "kurta", "kurti", "lehenga", "salwar", "ethnic", "dupatta", "suit set", "anarkali"] },
  { slug: "men-women-fashion", title: "Men & Women Fashion", shortTitle: "Fashion", description: "Everyday styles for everyone", keywords: ["clothing-apparel", "clothing", "apparel", "fashion", "shirt", "t-shirt", "jeans", "dress", "topwear", "bottomwear", "jacket", "hoodie", "trouser"] },
  { slug: "shoes-footwear", title: "Shoes & Footwear", shortTitle: "Footwear", description: "Shoes, sneakers and sandals", keywords: ["shoes", "shoe", "footwear", "sneaker", "sandal", "slipper", "boots", "heels", "flip-flop"] },
  { slug: "mobiles-tech", title: "Mobiles & Tech", shortTitle: "Mobiles & Tech", description: "Smartphones and computing", keywords: ["phones-accessories", "phone", "mobile", "smartphone", "iphone", "laptop", "computer", "tablet"] },
  { slug: "electronics-gadgets", title: "Electronics & Gadgets", shortTitle: "Electronics", description: "Audio, accessories and smart gadgets", keywords: ["electronics", "headphone", "earbud", "speaker", "camera", "charger", "power bank", "gaming", "gadget", "audio", "tv", "television"] },
  { slug: "watches-bags", title: "Watches & Bags", shortTitle: "Watches & Bags", description: "Watches, handbags and travel gear", keywords: ["watch", "watches", "bag", "bags", "handbag", "wallet", "luggage", "backpack", "sunglasses", "jewellery", "jewelry"] },
  { slug: "home-kitchen", title: "Home & Kitchen", shortTitle: "Home & Kitchen", description: "Make your home work beautifully", keywords: ["home-goods-furniture", "home", "kitchen", "furniture", "decor", "bedding", "cookware", "dinnerware", "storage", "furnishing"] },
  { slug: "beauty-personal-care", title: "Beauty & Personal Care", shortTitle: "Beauty & Care", description: "Beauty, skincare and grooming", keywords: ["health-beauty", "beauty", "personal care", "skincare", "skin care", "makeup", "cosmetic", "grooming", "hair care", "perfume", "fragrance"] },
  { slug: "appliances", title: "Appliances", shortTitle: "Appliances", description: "Useful appliances for everyday life", keywords: ["appliances", "refrigerator", "washing machine", "air conditioner", "microwave", "mixer", "grinder", "vacuum", "fan", "cooler"] },
  { slug: "grocery-essentials", title: "Grocery & Essentials", shortTitle: "Grocery", description: "Daily needs and household essentials", keywords: ["grocery", "groceries", "essentials", "food", "beverage", "snack", "staple", "household", "cleaning", "detergent"] },
  { slug: "toys-baby", title: "Toys & Baby", shortTitle: "Toys & Baby", description: "Playtime and baby essentials", keywords: ["toy", "toys", "baby", "infant", "newborn", "diaper", "feeding", "stroller", "kids", "children"] },
  { slug: "others", title: "Others", shortTitle: "Others", description: "More deals worth discovering", keywords: [] },
]

export function getDealCategory(deal: Pick<LiveDeal, "title" | "category">): DealCategory {
  const raw = String(deal.category || "").toLowerCase().replace(/[_/]+/g, "-")
  const title = String(deal.title || "").toLowerCase()
  const source = `${raw} ${title}`
  // More specific categories are deliberately checked before broad fashion/electronics groups.
  for (const category of dealCategories.slice(0, -1)) {
    if (category.keywords.some((term) => source.includes(term))) return category
  }
  return dealCategories[dealCategories.length - 1]
}

export function getCategoryDeals(deals: LiveDeal[], slug: string): LiveDeal[] {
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
  const known = ["Campus", "Puma", "Adidas", "Nike", "Bata", "Asian", "Skechers", "Reebok", "Woodland", "Libas", "Biba", "W", "Aurelia", "Jockey", "Levi's", "Roadster", "H&M", "Zara", "Allen Solly", "Peter England", "boAt", "Noise", "Fire-Boltt", "Samsung", "Apple", "OnePlus", "Redmi", "Realme", "Vivo", "Oppo", "HP", "Lenovo", "Dell", "Sony", "LG", "Philips", "Prestige", "Bajaj", "Havells", "Titan", "Fastrack", "Casio", "Wildcraft", "Skybags"]
  const titles = deals.map((deal) => deal.title.toLowerCase())
  return known.filter((brand) => brand.length > 2 && titles.some((title) => {
    const escaped = brand.toLowerCase().replace(/[.*+?^${}()|[\]\\\\]/g, "\\\\  const text = deals.map((deal) => deal.title.toLowerCase()).join(" ")
  return known.filter((brand) => text.includes(brand.toLowerCase())).slice(0, 18)")
    return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)", "i").test(title)
  })).slice(0, 18)
}
