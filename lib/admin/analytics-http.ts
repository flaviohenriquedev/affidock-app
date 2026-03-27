import {
  getMockAffiliateDashboardData,
  type AffiliateDashboardData,
  type AffiliateDataSource,
} from "@/lib/admin/affiliate-analytics"

function toAbsoluteApiBaseUrl() {
  const base = process.env.AFFIDOCK_API_BASE_URL ?? "http://localhost:8080"
  return base.replace(/\/+$/, "")
}

function normalizeData(
  source: AffiliateDataSource,
  payload: unknown,
  fallbackNote: string
): AffiliateDashboardData {
  if (typeof payload !== "object" || payload === null) {
    return getMockAffiliateDashboardData(source, [fallbackNote, "Payload invalido retornado pela API."])
  }

  const typed = payload as Partial<AffiliateDashboardData>
  if (!typed.kpis || !typed.funnelSeries || !typed.groupSeries || !typed.productSeries || !typed.channelMix) {
    return getMockAffiliateDashboardData(source, [
      fallbackNote,
      "Payload incompleto retornado pela API. Aplicado fallback para mock.",
    ])
  }

  return {
    ...typed,
    source,
    notes: Array.isArray(typed.notes)
      ? typed.notes.map((note) => String(note))
      : [fallbackNote, "Dados retornados pela API sem campo notes."],
  } as AffiliateDashboardData
}

export async function fetchGoogleAdsDashboardData(): Promise<AffiliateDashboardData> {
  const baseUrl = toAbsoluteApiBaseUrl()
  try {
    const response = await fetch(`${baseUrl}/analytics/google-ads/dashboard`, {
      method: "GET",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    })

    if (!response.ok) {
      return getMockAffiliateDashboardData("googleAds", [
        `Google Ads API indisponivel (${response.status}).`,
        "Fallback para mock ativo ate endpoint real ser publicado.",
      ])
    }

    const payload = await response.json()
    return normalizeData("googleAds", payload, "Fonte real Google Ads conectada.")
  } catch (error) {
    return getMockAffiliateDashboardData("googleAds", [
      "Erro de rede ao consultar Google Ads via API.",
      `Detalhe: ${error instanceof Error ? error.message : "erro desconhecido"}`,
    ])
  }
}

export async function fetchAffiliateNetworkDashboardData(): Promise<AffiliateDashboardData> {
  const baseUrl = toAbsoluteApiBaseUrl()
  try {
    const response = await fetch(`${baseUrl}/analytics/affiliate/dashboard`, {
      method: "GET",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
    })

    if (!response.ok) {
      return getMockAffiliateDashboardData("affiliateApi", [
        `Affiliate API indisponivel (${response.status}).`,
        "Fallback para mock ativo ate endpoint real ser publicado.",
      ])
    }

    const payload = await response.json()
    return normalizeData("affiliateApi", payload, "Fonte real Affiliate API conectada.")
  } catch (error) {
    return getMockAffiliateDashboardData("affiliateApi", [
      "Erro de rede ao consultar Affiliate API.",
      `Detalhe: ${error instanceof Error ? error.message : "erro desconhecido"}`,
    ])
  }
}

