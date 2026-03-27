export type GroupCardData = {
  id: number
  name: string
  productCount: number
  brandHex: string
  iconSlug: string
}

export type ProductCardData = {
  id: number
  groupId: number
  name: string
  productCount: number
  accentHex: string
  affiliateUrl: string
}

export const initialGroups: GroupCardData[] = [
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
  { id: 11, groupId: 1, name: "Kit Afiliado Pro", productCount: 18, accentHex: "#EE4D2D", affiliateUrl: "https://shopee.com.br/kit-afiliado-pro" },
  { id: 12, groupId: 1, name: "Mini Curso Shopee Ads", productCount: 42, accentHex: "#F04E23", affiliateUrl: "https://shopee.com.br/mini-curso-shopee-ads" },
  { id: 13, groupId: 1, name: "Pack Criativos Shopee", productCount: 8, accentHex: "#0F9DEF", affiliateUrl: "https://shopee.com.br/pack-criativos-shopee" },
  { id: 14, groupId: 1, name: "Checklist Oferta Campea", productCount: 27, accentHex: "#7D4AEA", affiliateUrl: "https://shopee.com.br/checklist-oferta-campea" },
  { id: 15, groupId: 1, name: "Template Copy Conversao", productCount: 13, accentHex: "#22C55E", affiliateUrl: "https://shopee.com.br/template-copy-conversao" },
  { id: 16, groupId: 1, name: "Guia Frete e Cupom", productCount: 31, accentHex: "#EE4D2D", affiliateUrl: "https://shopee.com.br/guia-frete-cupom" },
  { id: 17, groupId: 1, name: "Acelerador de Reels", productCount: 16, accentHex: "#FF7A59", affiliateUrl: "https://shopee.com.br/acelerador-de-reels" },
  { id: 18, groupId: 1, name: "Planilha Margem Shopee", productCount: 24, accentHex: "#F97316", affiliateUrl: "https://shopee.com.br/planilha-margem-shopee" },
  { id: 19, groupId: 1, name: "Pacote Thumbnail Mobile", productCount: 11, accentHex: "#FB7185", affiliateUrl: "https://shopee.com.br/pacote-thumbnail-mobile" },
  { id: 20, groupId: 1, name: "Kit Scripts Atendimento", productCount: 29, accentHex: "#14B8A6", affiliateUrl: "https://shopee.com.br/kit-scripts-atendimento" },
]

export function nextEntityId(groups: GroupCardData[], products: ProductCardData[]) {
  return Math.max(0, ...groups.map((group) => group.id), ...products.map((product) => product.id)) + 1
}
