"use client"

import * as React from "react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateStoreDialog } from "@/components/admin/create-store-dialog"
import { StoreCard } from "@/components/admin/store-card"
import { initialProducts, initialStores, nextEntityId, type StoreCardData } from "@/lib/admin/mock-data"

export default function StoresPage() {
  const [stores, setStores] = React.useState<StoreCardData[]>(initialStores)
  const [createOpen, setCreateOpen] = React.useState(false)

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Lojas</h1>
          <p className="text-muted-foreground mt-1 text-sm">Gerencie marketplaces e parceiros conectados.</p>
        </div>
        <AdminAddButton label="Nova loja" onClick={() => setCreateOpen(true)} />
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {stores.map((store) => (
          <StoreCard key={store.id} store={store} href={`/admin/stores/${store.id}`} />
        ))}
      </section>

      <CreateStoreDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={(payload) => {
          setStores((prev) => [
            ...prev,
            {
              id: nextEntityId(prev, initialProducts),
              name: payload.name,
              brandHex: payload.brandHex,
              iconSlug: payload.iconSlug,
              productCount: 0,
            },
          ])
        }}
      />
    </div>
  )
}
