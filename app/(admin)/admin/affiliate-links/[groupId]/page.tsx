"use client"

import * as React from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, FolderX, Trash2 } from "lucide-react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateProductDialog } from "@/components/admin/create-product-dialog"
import { ProductCard, type ProductCardData } from "@/components/admin/product-card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import { showApiToast } from "@/lib/api/toast-api-error"
import { groupService } from "@/lib/api/services/group-service"
import { productService } from "@/lib/api/services/product-service"
import type { GroupResponse } from "@/lib/api/services/group-service"

type PendingAction =
  | { type: "deleteSelected"; ids: string[] }
  | { type: "deleteOne"; id: string; name: string }
  | { type: "deleteGroup"; id: string; name: string }

export default function GroupDetailPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams<{ groupId: string }>()
  const groupId = params?.groupId
  const [group, setGroup] = React.useState<GroupResponse | null>(null)
  const [allProducts, setAllProducts] = React.useState<ProductCardData[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingProductId, setEditingProductId] = React.useState<string | null>(null)
  const [selectedProductIds, setSelectedProductIds] = React.useState<string[]>([])
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(null)
  const [confirmCountdown, setConfirmCountdown] = React.useState(0)

  React.useEffect(() => {
    async function loadData() {
      if (!groupId || status !== "authenticated" || !session?.backendAccessToken) {
        if (status !== "loading") setLoading(false)
        return
      }
      try {
        const groupResponse = await groupService.findById(groupId, session.backendAccessToken)
        setGroup(groupResponse)

        try {
          const productsResponse = await productService.findAll(session.backendAccessToken)
          setAllProducts(
            productsResponse
              .filter((product) => product.groupId === groupId)
              .map((product) => ({
                id: product.id,
                groupId: product.groupId,
                name: product.name,
                productCount: 0,
                accentHex: product.accentHex,
                affiliateUrl: product.affiliateUrl,
                imageUrl: product.imageUrl ?? null,
                producerName: product.producerName ?? null,
                originalPriceCents: product.originalPriceCents ?? null,
                salePriceCents: product.salePriceCents ?? null,
              }))
          )
        } catch (error) {
          setAllProducts([])
          showApiToast(error)
        }
      } catch (error) {
        showApiToast(error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [groupId, session?.backendAccessToken, status])

  React.useEffect(() => {
    if (!pendingAction) {
      setConfirmCountdown(0)
      return
    }

    setConfirmCountdown(2)
    const intervalId = window.setInterval(() => {
      setConfirmCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [pendingAction])

  React.useEffect(() => {
    setSelectedProductIds((prev) => prev.filter((id) => allProducts.some((product) => product.id === id)))
  }, [allProducts])

  function updateGroupProductCount(totalProducts: number) {
    setGroup((prev) => (prev ? { ...prev, productCount: totalProducts } : prev))
  }

  function ProductCardSkeleton({ index }: { index: number }) {
    return (
      <div
        key={`product-skeleton-${index}`}
        className="bg-card overflow-hidden rounded-lg border border-border/80 shadow-sm"
        aria-hidden
      >
        <div className="relative aspect-[4/3]">
          <div className="shimmer h-full w-full bg-muted/60" />
          <div className="shimmer absolute left-2 top-2 size-4 rounded bg-muted/50" />
          <div className="shimmer absolute right-2 top-2 size-8 rounded-md bg-muted/50" />
        </div>
        <div className="space-y-2 p-3">
          <div className="shimmer h-4 w-4/5 rounded bg-muted/60" />
          <div className="shimmer h-3 w-2/4 rounded bg-muted/50" />
          <div className="shimmer h-8 w-2/3 rounded bg-muted/60" />
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="shimmer h-9 w-24 rounded bg-muted/50" />
          <div className="shimmer h-7 w-56 rounded bg-muted/60" />
          <div className="shimmer h-4 w-72 rounded bg-muted/50" />
        </div>
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} index={index} />
          ))}
        </section>
      </div>
    )
  }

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

  const currentGroup = group
  const groupProducts = allProducts.filter((product) => product.groupId === currentGroup.id)
  const editingProduct = groupProducts.find((product) => product.id === editingProductId) ?? null
  const isEditing = editingProduct !== null
  const allSelected = groupProducts.length > 0 && selectedProductIds.length === groupProducts.length

  function handleToggleProductSelection(productId: string, checked: boolean) {
    setSelectedProductIds((prev) => {
      if (checked) return prev.includes(productId) ? prev : [...prev, productId]
      return prev.filter((idItem) => idItem !== productId)
    })
  }

  function handleDeleteSelectedProducts() {
    if (selectedProductIds.length === 0) return
    setPendingAction({ type: "deleteSelected", ids: [...selectedProductIds] })
  }

  function handleDeleteSingleProduct(productId: string, productName: string) {
    setPendingAction({ type: "deleteOne", id: productId, name: productName })
  }

  function handleDeleteGroup() {
    setPendingAction({ type: "deleteGroup", id: currentGroup.id, name: currentGroup.name })
  }

  async function runConfirmedAction() {
    if (!pendingAction) return

    if (pendingAction.type === "deleteSelected") {
      if (!session?.backendAccessToken) return
      try {
        await Promise.all(pendingAction.ids.map((idItem) => productService.delete(idItem, session.backendAccessToken)))
        setAllProducts((prev) => {
          const nextProducts = prev.filter((product) => !pendingAction.ids.includes(product.id))
          updateGroupProductCount(nextProducts.length)
          return nextProducts
        })
        setSelectedProductIds([])
        setEditingProductId((prev) => (prev !== null && pendingAction.ids.includes(prev) ? null : prev))
        toast.success(`${pendingAction.ids.length} produto(s) excluido(s).`)
        setPendingAction(null)
      } catch (error) {
        showApiToast(error)
      }
      return
    }

    if (pendingAction.type === "deleteOne") {
      if (!session?.backendAccessToken) return
      try {
        await productService.delete(pendingAction.id, session.backendAccessToken)
        setAllProducts((prev) => {
          const nextProducts = prev.filter((product) => product.id !== pendingAction.id)
          updateGroupProductCount(nextProducts.length)
          return nextProducts
        })
        setSelectedProductIds((prev) => prev.filter((idItem) => idItem !== pendingAction.id))
        if (editingProductId === pendingAction.id) setEditingProductId(null)
        toast.success(`Produto "${pendingAction.name}" excluido.`)
        setPendingAction(null)
      } catch (error) {
        showApiToast(error)
      }
      return
    }

    if (!session?.backendAccessToken) return
    try {
      await groupService.delete(pendingAction.id, session.backendAccessToken)
      toast.success(`Grupo "${pendingAction.name}" excluido.`)
      setPendingAction(null)
      router.push("/admin/affiliate-links")
    } catch (error) {
      showApiToast(error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <Button asChild variant="outline" className="h-9 w-fit gap-2">
            <Link href="/admin/affiliate-links">
              <ArrowLeft className="size-4" aria-hidden />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold tracking-tight">{currentGroup.name}</h1>
          <p className="text-muted-foreground text-sm">
            Produtos relacionados a este grupo de links afiliados.
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
          <AdminAddButton label="Novo produto" onClick={() => setCreateOpen(true)} className="shrink-0" />
          <Button
            type="button"
            variant="outline"
            className="h-10 shrink-0 cursor-pointer gap-2 px-2.5 sm:px-3"
            onClick={handleDeleteGroup}
            aria-label="Excluir grupo"
            title="Excluir grupo"
          >
            <FolderX className="size-4" aria-hidden />
            <span className="hidden sm:inline">Excluir grupo</span>
          </Button>
          {selectedProductIds.length > 0 ? (
            <Button
              type="button"
              variant="destructive"
              className="h-10 shrink-0 cursor-pointer gap-2 px-2.5 sm:px-3"
              onClick={handleDeleteSelectedProducts}
              aria-label={`Excluir selecionados (${selectedProductIds.length})`}
              title={`Excluir selecionados (${selectedProductIds.length})`}
            >
              <Trash2 className="size-4" aria-hidden />
              <span className="hidden sm:inline">Excluir selecionados ({selectedProductIds.length})</span>
            </Button>
          ) : null}
        </div>
      </div>

      {groupProducts.length > 0 ? (
        <label className="text-muted-foreground inline-flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
          <span className="inline-flex size-7 shrink-0 items-center justify-center">
            <input
              type="checkbox"
              className="size-3.5 cursor-pointer accent-primary"
              checked={allSelected}
              onChange={(event) => {
                if (event.target.checked) {
                  setSelectedProductIds(groupProducts.map((product) => product.id))
                  return
                }
                setSelectedProductIds([])
              }}
            />
          </span>
          Selecionar todos
        </label>
      ) : null}

      {groupProducts.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm font-medium">Nenhum produto cadastrado neste grupo.</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Clique em <span className="font-medium">Novo produto</span> para criar o primeiro.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
          {groupProducts.map((product) => (
            <div key={product.id} className="relative">
              <div className="absolute left-2 top-2 z-30 inline-flex size-7 items-center justify-center">
                <input
                  type="checkbox"
                  aria-label={`Selecionar produto ${product.name}`}
                  className="size-3.5 cursor-pointer accent-primary"
                  checked={selectedProductIds.includes(product.id)}
                  onChange={(event) => handleToggleProductSelection(product.id, event.target.checked)}
                  onClick={(event) => {
                    event.stopPropagation()
                  }}
                />
              </div>
              <ProductCard
                product={product}
                href={product.affiliateUrl}
                onEdit={(selectedProduct) => {
                  setEditingProductId(selectedProduct.id)
                  setCreateOpen(true)
                }}
                onDelete={(selectedProduct) => handleDeleteSingleProduct(selectedProduct.id, selectedProduct.name)}
                compact
              />
            </div>
          ))}
        </section>
      )}

      <CreateProductDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) setEditingProductId(null)
        }}
        initialProduct={
          editingProduct
            ? {
                name: editingProduct.name,
                accentHex: editingProduct.accentHex,
                affiliateUrl: editingProduct.affiliateUrl,
                imageUrl: editingProduct.imageUrl ?? "",
                producerName: editingProduct.producerName ?? "",
                originalPriceCents: editingProduct.originalPriceCents ?? null,
                salePriceCents: editingProduct.salePriceCents ?? 0,
              }
            : null
        }
        title={isEditing ? "Editar produto" : "Novo produto"}
        submitLabel={isEditing ? "Salvar alteracoes" : "Criar produto"}
        onCreate={async (payload) => {
          if (!session?.backendAccessToken) return

          try {
            if (isEditing && editingProductId !== null) {
              const updated = await productService.update(
                editingProductId,
                { ...payload, groupId: currentGroup.id },
                session.backendAccessToken
              )

              setAllProducts((prev) =>
                prev.map((product) =>
                  product.id === editingProductId
                    ? {
                        id: updated.id,
                        groupId: updated.groupId,
                        name: updated.name,
                        productCount: 0,
                        accentHex: updated.accentHex,
                        affiliateUrl: updated.affiliateUrl,
                        imageUrl: updated.imageUrl ?? null,
                        producerName: updated.producerName ?? null,
                        originalPriceCents: updated.originalPriceCents ?? null,
                        salePriceCents: updated.salePriceCents ?? null,
                      }
                    : product
                )
              )
              updateGroupProductCount(allProducts.length)
            } else {
              const created = await productService.create(
                { ...payload, groupId: currentGroup.id },
                session.backendAccessToken
              )
              setAllProducts((prev) => {
                const nextProducts = [
                  ...prev,
                  {
                    id: created.id,
                    groupId: created.groupId,
                    name: created.name,
                    productCount: 0,
                    accentHex: created.accentHex,
                    affiliateUrl: created.affiliateUrl,
                    imageUrl: created.imageUrl ?? null,
                    producerName: created.producerName ?? null,
                    originalPriceCents: created.originalPriceCents ?? null,
                    salePriceCents: created.salePriceCents ?? null,
                  },
                ]
                updateGroupProductCount(nextProducts.length)
                return nextProducts
              })
            }
            setEditingProductId(null)
          } catch (error) {
            showApiToast(error)
            throw error
          }
        }}
      />

      <AlertDialog open={pendingAction !== null} onOpenChange={(open) => !open && setPendingAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusao</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.type === "deleteSelected"
                ? `Deseja excluir ${pendingAction.ids.length} produto(s) selecionado(s)?`
                : pendingAction?.type === "deleteOne"
                  ? `Deseja excluir o produto "${pendingAction.name}"?`
                  : pendingAction?.type === "deleteGroup"
                    ? `Deseja excluir o grupo "${pendingAction.name}"? Essa acao nao pode ser desfeita.`
                    : "Confirme a acao para continuar."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="cursor-pointer"
              onClick={runConfirmedAction}
              disabled={confirmCountdown > 0}
            >
              {confirmCountdown > 0 ? `Confirmar (${confirmCountdown})` : "Confirmar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

