import {
  getMockAffiliateDashboardData,
  type AffiliateDashboardData,
  type AffiliateDataSource,
} from "@/lib/admin/affiliate-analytics"

export type AnalyticsSourceAdapter = {
  kind: AffiliateDataSource
  getDashboardData: () => Promise<AffiliateDashboardData>
}

const mockAdapter: AnalyticsSourceAdapter = {
  kind: "mock",
  async getDashboardData() {
    return getMockAffiliateDashboardData("mock", [
      "Fonte mock selecionada por configuracao de ambiente.",
      "Use AFFIDOCK_ANALYTICS_SOURCE=googleAds ou affiliateApi para simular os conectores reais.",
    ])
  },
}

const googleAdsAdapter: AnalyticsSourceAdapter = {
  kind: "googleAds",
  async getDashboardData() {
    return getMockAffiliateDashboardData("googleAds", [
      "Stub Google Ads ativo: implementacao real pendente de OAuth e consulta GAQL.",
      "Métricas esperadas: custo, cliques, impressoes, CTR, CPC, conversoes e valor de conversao.",
    ])
  },
}

const affiliateApiAdapter: AnalyticsSourceAdapter = {
  kind: "affiliateApi",
  async getDashboardData() {
    return getMockAffiliateDashboardData("affiliateApi", [
      "Stub Affiliate API ativo: implementacao real pendente de credenciais por loja/plataforma.",
      "Métricas esperadas: cliques por link, pedidos, comissao, status da venda e estornos.",
    ])
  },
}

const adapterMap: Record<AffiliateDataSource, AnalyticsSourceAdapter> = {
  mock: mockAdapter,
  googleAds: googleAdsAdapter,
  affiliateApi: affiliateApiAdapter,
}

export function resolveAnalyticsSource(envValue: string | undefined): AnalyticsSourceAdapter {
  const normalized = (envValue ?? "mock").trim() as AffiliateDataSource
  return adapterMap[normalized] ?? adapterMap.mock
}

