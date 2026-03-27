import {
  getMockAffiliateDashboardData,
  type AffiliateDashboardData,
  type AffiliateDataSource,
} from "@/lib/admin/affiliate-analytics"
import { fetchAffiliateNetworkDashboardData, fetchGoogleAdsDashboardData } from "@/lib/admin/analytics-http"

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
    return fetchGoogleAdsDashboardData()
  },
}

const affiliateApiAdapter: AnalyticsSourceAdapter = {
  kind: "affiliateApi",
  async getDashboardData() {
    return fetchAffiliateNetworkDashboardData()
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

