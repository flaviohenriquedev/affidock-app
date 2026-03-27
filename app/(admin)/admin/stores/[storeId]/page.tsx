import Link from "next/link"
import { notFound } from "next/navigation"
import { initialStores } from "@/lib/admin/mock-data"

type StoreDetailPageProps = {
  params: Promise<{ storeId: string }>
}

export default async function StoreDetailPage({ params }: StoreDetailPageProps) {
  const { storeId } = await params
  const id = Number.parseInt(storeId, 10)
  const store = initialStores.find((item) => item.id === id)

  if (!store) notFound()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/admin/stores" className="text-primary text-sm hover:underline">Voltar para lojas</Link>
        <h1 className="text-2xl font-semibold tracking-tight">{store.name}</h1>
        <p className="text-muted-foreground text-sm">Detalhamento da loja e indicadores principais.</p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Produtos cadastrados</p><p className="mt-1 text-2xl font-semibold">{store.productCount}</p></article>
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Cor da marca</p><div className="mt-2 flex items-center gap-2"><span className="size-5 rounded border" style={{ backgroundColor: store.brandHex }} aria-hidden /><span className="font-mono text-sm">{store.brandHex}</span></div></article>
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Icone (Simple Icons)</p><p className="mt-1 font-mono text-sm">{store.iconSlug}</p></article>
      </section>
    </div>
  )
}
