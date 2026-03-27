import { DashboardOverview } from "@/components/admin/dashboard-overview"
import { resolveAnalyticsSource } from "@/lib/admin/analytics-source"

export default async function DashboardPage() {
  const adapter = resolveAnalyticsSource(process.env.AFFIDOCK_ANALYTICS_SOURCE)
  const data = await adapter.getDashboardData()
  return <DashboardOverview data={data} />
}
