export type StoreCardData = {
  id: number
  name: string
  productCount: number
  brandHex: string
  iconSlug: string
}

export type ProductCardData = {
  id: number
  name: string
  productCount: number
  accentHex: string
}

export const initialStores: StoreCardData[] = [
  { id: 1, name: "Shopee", productCount: 124, brandHex: "#EE4D2D", iconSlug: "shopee" },
  { id: 2, name: "Mercado Livre", productCount: 92, brandHex: "#FFE600", iconSlug: "mercadolibre" },
  { id: 3, name: "Hotmart", productCount: 56, brandHex: "#F04E23", iconSlug: "hotmart" },
  { id: 4, name: "Amazon", productCount: 213, brandHex: "#FF9900", iconSlug: "amazon" },
  { id: 5, name: "Magalu", productCount: 35, brandHex: "#0080FF", iconSlug: "magazineluiza" },
  { id: 6, name: "Kabum", productCount: 47, brandHex: "#FF6F00", iconSlug: "kabum" },
  { id: 7, name: "AliExpress", productCount: 88, brandHex: "#FF4747", iconSlug: "aliexpress" },
  { id: 8, name: "Eduzz", productCount: 19, brandHex: "#7D4AEA", iconSlug: "eduzz" },
  { id: 9, name: "Monetizze", productCount: 23, brandHex: "#00BCD4", iconSlug: "monetizze" },
  { id: 10, name: "Americanas", productCount: 41, brandHex: "#CC0000", iconSlug: "americanas" },
]

export const initialProducts: ProductCardData[] = [
  { id: 11, name: "Kit Afiliado Pro", productCount: 18, accentHex: "#EE4D2D" },
  { id: 12, name: "Curso Vendas 2026", productCount: 42, accentHex: "#F04E23" },
  { id: 13, name: "Mentoria Ads", productCount: 8, accentHex: "#0F9DEF" },
  { id: 14, name: "Pack Landing Pages", productCount: 27, accentHex: "#7D4AEA" },
  { id: 15, name: "Automacao WhatsApp", productCount: 13, accentHex: "#22C55E" },
]

export function nextEntityId(stores: StoreCardData[], products: ProductCardData[]) {
  return Math.max(0, ...stores.map((store) => store.id), ...products.map((product) => product.id)) + 1
}
