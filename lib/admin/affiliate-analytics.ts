import { initialProducts, initialStores } from "@/lib/admin/mock-data"

export type AffiliateDataSource = "mock" | "googleAds" | "affiliateApi"

export type CampaignFunnelPoint = {
  label: string
  clicks: number
  leads: number
  sales: number
  spend: number
  revenue: number
}

export type StorePerformancePoint = {
  storeId: number
  storeName: string
  clicks: number
  spend: number
  revenue: number
  profit: number
  roiPct: number
}

export type ProductPerformancePoint = {
  productId: number
  productName: string
  clicks: number
  conversions: number
  revenue: number
  profit: number
  conversionRatePct: number
}

export type ChannelMixPoint = {
  channel: string
  value: number
}

export type DashboardKpis = {
  totalClicks: number
  totalSpend: number
  totalRevenue: number
  totalProfit: number
  avgRoiPct: number
  avgConversionRatePct: number
}

export type AffiliateDashboardData = {
  source: AffiliateDataSource
  notes: string[]
  kpis: DashboardKpis
  funnelSeries: CampaignFunnelPoint[]
  storeSeries: StorePerformancePoint[]
  productSeries: ProductPerformancePoint[]
  channelMix: ChannelMixPoint[]
}

function toCurrency(value: number) {
  return Math.round(value * 100) / 100
}

export function getMockAffiliateDashboardData(
  source: AffiliateDataSource = "mock",
  notes: string[] = ["Dados ficticios para validacao de UX e estrutura de metricas."]
): AffiliateDashboardData {
  const funnelSeries: CampaignFunnelPoint[] = [
    { label: "Sem 1", clicks: 12840, leads: 1120, sales: 164, spend: 4210, revenue: 11650 },
    { label: "Sem 2", clicks: 13630, leads: 1182, sales: 171, spend: 4470, revenue: 12480 },
    { label: "Sem 3", clicks: 14980, leads: 1275, sales: 188, spend: 4620, revenue: 13230 },
    { label: "Sem 4", clicks: 15820, leads: 1388, sales: 205, spend: 4890, revenue: 14120 },
    { label: "Sem 5", clicks: 17110, leads: 1451, sales: 214, spend: 5050, revenue: 14900 },
    { label: "Sem 6", clicks: 17740, leads: 1524, sales: 227, spend: 5290, revenue: 15640 },
    { label: "Sem 7", clicks: 18330, leads: 1592, sales: 241, spend: 5450, revenue: 16380 },
    { label: "Sem 8", clicks: 19540, leads: 1688, sales: 259, spend: 5710, revenue: 17420 },
  ]

  const storeSeries = initialStores.map((store, index) => {
    const clicks = 3200 + index * 610 + (store.productCount % 7) * 170
    const spend = toCurrency(clicks * (0.27 + (index % 3) * 0.03))
    const revenue = toCurrency(clicks * (0.92 + (index % 4) * 0.08))
    const profit = toCurrency(revenue - spend)
    const roiPct = toCurrency((profit / Math.max(spend, 1)) * 100)

    return {
      storeId: store.id,
      storeName: store.name,
      clicks,
      spend,
      revenue,
      profit,
      roiPct,
    }
  })

  const productSeries = initialProducts.map((product, index) => {
    const clicks = 2100 + index * 530
    const conversions = 46 + index * 9
    const revenue = toCurrency(4100 + index * 1380)
    const profit = toCurrency(revenue * (0.54 + (index % 2) * 0.06))
    const conversionRatePct = toCurrency((conversions / clicks) * 100)

    return {
      productId: product.id,
      productName: product.name,
      clicks,
      conversions,
      revenue,
      profit,
      conversionRatePct,
    }
  })

  const channelMix: ChannelMixPoint[] = [
    { channel: "Google Ads", value: 38 },
    { channel: "Meta Ads", value: 29 },
    { channel: "Organico", value: 18 },
    { channel: "Influencers", value: 9 },
    { channel: "Email", value: 6 },
  ]

  const totalClicks = funnelSeries.reduce((acc, point) => acc + point.clicks, 0)
  const totalSpend = toCurrency(funnelSeries.reduce((acc, point) => acc + point.spend, 0))
  const totalRevenue = toCurrency(funnelSeries.reduce((acc, point) => acc + point.revenue, 0))
  const totalProfit = toCurrency(totalRevenue - totalSpend)
  const avgRoiPct = toCurrency((totalProfit / Math.max(totalSpend, 1)) * 100)
  const avgConversionRatePct = toCurrency(
    (funnelSeries.reduce((acc, point) => acc + point.sales, 0) / Math.max(totalClicks, 1)) * 100
  )

  return {
    source,
    notes,
    kpis: {
      totalClicks,
      totalSpend,
      totalRevenue,
      totalProfit,
      avgRoiPct,
      avgConversionRatePct,
    },
    funnelSeries,
    storeSeries,
    productSeries,
    channelMix,
  }
}
