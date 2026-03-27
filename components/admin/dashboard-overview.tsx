"use client"

import Link from "next/link"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  Activity,
  CircleDollarSign,
  HandCoins,
  MousePointerClick,
  Store,
  TrendingUp,
} from "lucide-react"
import type { AffiliateDashboardData } from "@/lib/admin/affiliate-analytics"

const channelColors = ["#605dff", "#7f7dff", "#a19fff", "#c0bfff", "#d8d7ff"]

type DashboardOverviewProps = {
  data: AffiliateDashboardData
}

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
}

function formatNumber(value: number) {
  return value.toLocaleString("pt-BR")
}

function KpiCard({
  label,
  value,
  helper,
  icon: Icon,
}: {
  label: string
  value: string
  helper: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <article className="bg-card rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm">{label}</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
          <p className="text-muted-foreground mt-1 text-xs">{helper}</p>
        </div>
        <span className="bg-primary/10 text-primary inline-flex size-9 items-center justify-center rounded-md">
          <Icon className="size-4" />
        </span>
      </div>
    </article>
  )
}

export function DashboardOverview({ data }: DashboardOverviewProps) {
  const topGroups = [...data.groupSeries].sort((a, b) => b.profit - a.profit).slice(0, 6)
  const topProducts = [...data.productSeries].sort((a, b) => b.profit - a.profit).slice(0, 5)

  return (
    <div className="space-y-6 md:space-y-7">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Visao consolidada de performance de afiliacao por grupo, produto e canal.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="bg-primary/10 text-primary inline-flex rounded-md px-2 py-1 text-xs font-medium">
            Fonte: {data.source}
          </span>
          {data.notes.map((note) => (
            <span key={note} className="text-muted-foreground text-xs">
              {note}
            </span>
          ))}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          label="Cliques"
          value={formatNumber(data.kpis.totalClicks)}
          helper="Total no periodo monitorado"
          icon={MousePointerClick}
        />
        <KpiCard
          label="Investimento"
          value={formatCurrency(data.kpis.totalSpend)}
          helper="Midia paga e distribuicao"
          icon={HandCoins}
        />
        <KpiCard
          label="Receita"
          value={formatCurrency(data.kpis.totalRevenue)}
          helper="Comissao + vendas atribuidas"
          icon={CircleDollarSign}
        />
        <KpiCard
          label="Lucro"
          value={formatCurrency(data.kpis.totalProfit)}
          helper="Receita - investimento"
          icon={TrendingUp}
        />
        <KpiCard
          label="ROI medio"
          value={`${data.kpis.avgRoiPct.toFixed(1)}%`}
          helper="Retorno sobre investimento"
          icon={Activity}
        />
        <KpiCard
          label="Conversao media"
          value={`${data.kpis.avgConversionRatePct.toFixed(2)}%`}
          helper="Vendas por clique"
          icon={Store}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <article className="bg-card rounded-lg border p-4">
          <div className="mb-4">
            <h2 className="text-base font-semibold">Funil de campanha por semana</h2>
            <p className="text-muted-foreground text-sm">Cliques, investimento e receita atribuida.</p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.funnelSeries} margin={{ left: 4, right: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(127,127,127,0.2)" />
                <XAxis dataKey="label" stroke="currentColor" className="text-muted-foreground text-xs" />
                <YAxis stroke="currentColor" className="text-muted-foreground text-xs" />
                <Tooltip
                  contentStyle={{ borderRadius: 8, borderColor: "rgba(96,93,255,0.2)" }}
                  formatter={(value, name) => {
                    if (name === "spend" || name === "revenue") return [formatCurrency(Number(value ?? 0)), String(name)]
                    return [formatNumber(Number(value ?? 0)), String(name)]
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="clicks" name="Cliques" stroke="#605dff" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="spend" name="Investimento" stroke="#f59e0b" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="revenue" name="Receita" stroke="#16a34a" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="bg-card rounded-lg border p-4">
          <div className="mb-4">
            <h2 className="text-base font-semibold">Mix de canais</h2>
            <p className="text-muted-foreground text-sm">Origem do trafego atribuido.</p>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip formatter={(value) => `${Number(value ?? 0)}%`} />
                <Pie data={data.channelMix} dataKey="value" nameKey="channel" innerRadius={52} outerRadius={88} paddingAngle={2}>
                  {data.channelMix.map((entry, index) => (
                    <Cell key={entry.channel} fill={channelColors[index % channelColors.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" height={24} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <article className="bg-card rounded-lg border p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Top grupos por lucro</h2>
              <p className="text-muted-foreground text-sm">Comparativo dos grupos com maior retorno.</p>
            </div>
            <Link href="/admin/affiliate-links" className="text-primary text-sm hover:underline">
              Ver grupos
            </Link>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topGroups} margin={{ left: 2, right: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(127,127,127,0.2)" />
                <XAxis dataKey="groupName" stroke="currentColor" className="text-muted-foreground text-xs" />
                <YAxis stroke="currentColor" className="text-muted-foreground text-xs" />
                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                <Bar dataKey="profit" name="Lucro" fill="#605dff" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="bg-card rounded-lg border p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Produtos mais rentaveis</h2>
              <p className="text-muted-foreground text-sm">Prontos para escala de investimento.</p>
            </div>
            <Link href="/admin/affiliate-links" className="text-primary text-sm hover:underline">
              Ver grupos
            </Link>
          </div>

          <div className="space-y-2">
            {topProducts.map((product) => (
              <article key={product.productId} className="bg-background rounded-md border px-3 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.productName}</p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {formatNumber(product.clicks)} cliques • {product.conversionRatePct.toFixed(2)}% conv.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{formatCurrency(product.profit)}</p>
                    <p className="text-muted-foreground text-xs">lucro</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </article>
      </section>

      <section className="bg-card rounded-lg border p-4">
        <h2 className="text-base font-semibold">Pronto para dados reais</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          O modelo ja suporta ingestao por grupo, produto e canal, com foco em cliques, investimento,
          receita, lucro e ROI por periodo.
        </p>
      </section>
    </div>
  )
}
