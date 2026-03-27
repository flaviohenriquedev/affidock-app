 "use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateProductDialog } from "@/components/admin/create-product-dialog"
import { ProductCard } from "@/components/admin/product-card"
import { Button } from "@/components/ui/button"
import { initialGroups, initialProducts, nextEntityId, type ProductCardData } from "@/lib/admin/mock-data"

export default function GroupDetailPage() {
  const params = useParams<{ groupId: string }>()
  const groupId = params?.groupId
  const id = Number.parseInt(groupId, 10)
  const group = initialGroups.find((item) => item.id === id)
  const [allProducts, setAllProducts] = React.useState<ProductCardData[]>(initialProducts)
  const [createOpen, setCreateOpen] = React.useState(false)

  if (!group) {
    return (
      <div className="space-y-3">
        <p className="text-muted-foreground text-sm">Grupo nao encontrado.</p>
        <Button asChild variant="outline" className="w-fit gap-2">
          <Link href="/admin/affiliate-links">
            <ArrowLeft className="size-4" aria-hidden />
            Voltar
          </Link>
        </Button>
      </div>
    )
  }

  const groupProducts = allProducts.filter((product) => product.groupId === group.id)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Button asChild variant="outline" className="h-9 w-fit gap-2">
            <Link href="/admin/affiliate-links">
              <ArrowLeft className="size-4" aria-hidden />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{group.name}</h1>
          <p className="text-muted-foreground text-sm">
            Produtos relacionados a este grupo de links afiliados.
          </p>
        </div>
        <AdminAddButton label="Novo produto" onClick={() => setCreateOpen(true)} />
      </div>

      <section className="grid grid-cols-12 gap-3 xl:grid-cols-8">
        {groupProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            compact
            className="col-span-6 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1"
          />
        ))}
      </section>

      <CreateProductDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(payload) => {
          setAllProducts((prev) => [
            ...prev,
            {
              id: nextEntityId(initialGroups, prev),
              groupId: group.id,
              name: payload.name,
              productCount: 0,
              accentHex: payload.accentHex,
            },
          ])
        }}
      />
    </div>
  )
}

