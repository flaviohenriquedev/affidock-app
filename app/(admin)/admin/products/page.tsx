"use client"

import * as React from "react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateProductDialog } from "@/components/admin/create-product-dialog"
import { ProductCard } from "@/components/admin/product-card"
import { initialProducts, initialStores, nextEntityId, type ProductCardData } from "@/lib/admin/mock-data"

export default function ProductsPage() {
  const [products, setProducts] = React.useState<ProductCardData[]>(initialProducts)
  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Produtos</h1>
          <p className="text-muted-foreground mt-1 text-sm">Organize os itens que voce promove e monitore unidades.</p>
        </div>
        <AdminAddButton label="Novo produto" onClick={() => setCreateOpen(true)} />
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} href={`/admin/products/${product.id}`} />
        ))}
      </section>

      <CreateProductDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(payload) => {
          setProducts((prev) => [
            ...prev,
            {
              id: nextEntityId(initialStores, prev),
              name: payload.name,
              productCount: payload.productCount,
              accentHex: payload.accentHex,
            },
          ])
        }}
      />
    </div>
  )
}
