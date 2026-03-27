import Link from "next/link"
import { notFound } from "next/navigation"
import { initialProducts } from "@/lib/admin/mock-data"

type ProductDetailPageProps = {
  params: Promise<{ productId: string }>
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { productId } = await params
  const id = Number.parseInt(productId, 10)
  const product = initialProducts.find((item) => item.id === id)

  if (!product) notFound()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href="/admin/products" className="text-primary text-sm hover:underline">Voltar para produtos</Link>
        <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
        <p className="text-muted-foreground text-sm">Detalhamento do produto e dados principais.</p>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Unidades</p><p className="mt-1 text-2xl font-semibold">{product.productCount}</p></article>
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Cor de destaque</p><div className="mt-2 flex items-center gap-2"><span className="size-5 rounded border" style={{ backgroundColor: product.accentHex }} aria-hidden /><span className="font-mono text-sm">{product.accentHex}</span></div></article>
        <article className="bg-card rounded-lg border p-4"><p className="text-muted-foreground text-sm">Codigo interno</p><p className="mt-1 font-mono text-sm">PRD-{product.id.toString().padStart(4, "0")}</p></article>
      </section>
    </div>
  )
}
