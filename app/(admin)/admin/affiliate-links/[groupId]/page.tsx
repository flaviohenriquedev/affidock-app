 "use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, FolderX, Trash2 } from "lucide-react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateProductDialog } from "@/components/admin/create-product-dialog"
import { ProductCard } from "@/components/admin/product-card"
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
import { initialGroups, initialProducts, nextEntityId, type ProductCardData } from "@/lib/admin/mock-data"

const DELETED_GROUPS_STORAGE_KEY = "affidock.deletedGroupIds"

type PendingAction =
  | { type: "deleteSelected"; ids: number[] }
  | { type: "deleteOne"; id: number; name: string }
  | { type: "deleteGroup"; id: number; name: string }

export default function GroupDetailPage() {
  const router = useRouter()
  const params = useParams<{ groupId: string }>()
  const groupId = params?.groupId
  const id = Number.parseInt(groupId, 10)
  const group = initialGroups.find((item) => item.id === id)
  const [allProducts, setAllProducts] = React.useState<ProductCardData[]>(initialProducts)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingProductId, setEditingProductId] = React.useState<number | null>(null)
  const [selectedProductIds, setSelectedProductIds] = React.useState<number[]>([])
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(null)
  const [confirmCountdown, setConfirmCountdown] = React.useState(0)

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

  function handleToggleProductSelection(productId: number, checked: boolean) {
    setSelectedProductIds((prev) => {
      if (checked) return prev.includes(productId) ? prev : [...prev, productId]
      return prev.filter((idItem) => idItem !== productId)
    })
  }

  function handleDeleteSelectedProducts() {
    if (selectedProductIds.length === 0) return
    setPendingAction({ type: "deleteSelected", ids: [...selectedProductIds] })
  }

  function handleDeleteSingleProduct(productId: number, productName: string) {
    setPendingAction({ type: "deleteOne", id: productId, name: productName })
  }

  function handleDeleteGroup() {
    setPendingAction({ type: "deleteGroup", id: currentGroup.id, name: currentGroup.name })
  }

  function runConfirmedAction() {
    if (!pendingAction) return

    if (pendingAction.type === "deleteSelected") {
      setAllProducts((prev) => prev.filter((product) => !pendingAction.ids.includes(product.id)))
      setSelectedProductIds([])
      setEditingProductId((prev) => (prev !== null && pendingAction.ids.includes(prev) ? null : prev))
      toast.success(`${pendingAction.ids.length} produto(s) excluido(s).`)
      setPendingAction(null)
      return
    }

    if (pendingAction.type === "deleteOne") {
      setAllProducts((prev) => prev.filter((product) => product.id !== pendingAction.id))
      setSelectedProductIds((prev) => prev.filter((idItem) => idItem !== pendingAction.id))
      if (editingProductId === pendingAction.id) setEditingProductId(null)
      toast.success(`Produto "${pendingAction.name}" excluido.`)
      setPendingAction(null)
      return
    }

    const storedRaw = window.localStorage.getItem(DELETED_GROUPS_STORAGE_KEY)
    const storedIds = storedRaw ? (JSON.parse(storedRaw) as number[]) : []
    const nextIds = storedIds.includes(pendingAction.id) ? storedIds : [...storedIds, pendingAction.id]
    window.localStorage.setItem(DELETED_GROUPS_STORAGE_KEY, JSON.stringify(nextIds))
    toast.success(`Grupo "${pendingAction.name}" excluido.`)
    setPendingAction(null)
    router.push("/admin/affiliate-links")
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
          <input
            type="checkbox"
            className="size-4 cursor-pointer"
            checked={allSelected}
            onChange={(event) => {
              if (event.target.checked) {
                setSelectedProductIds(groupProducts.map((product) => product.id))
                return
              }
              setSelectedProductIds([])
            }}
          />
          Selecionar todos
        </label>
      ) : null}

      <section className="grid grid-cols-12 gap-3 xl:grid-cols-8">
        {groupProducts.map((product) => (
          <div key={product.id} className="relative col-span-6 sm:col-span-4 md:col-span-3 lg:col-span-2 xl:col-span-1">
            <div className="absolute left-2 top-2 z-30 inline-flex size-8 items-center justify-center">
              <input
                type="checkbox"
                aria-label={`Selecionar produto ${product.name}`}
                className="size-4 cursor-pointer"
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
              }
            : null
        }
        title={isEditing ? "Editar produto" : "Novo produto"}
        submitLabel={isEditing ? "Salvar alteracoes" : "Criar produto"}
        onCreate={(payload) => {
          setAllProducts((prev) => {
            if (isEditing && editingProductId !== null) {
              return prev.map((product) =>
                product.id === editingProductId
                  ? {
                      ...product,
                      name: payload.name,
                      accentHex: payload.accentHex,
                      affiliateUrl: payload.affiliateUrl,
                    }
                  : product
              )
            }

            return [
              ...prev,
              {
                id: nextEntityId(initialGroups, prev),
                groupId: currentGroup.id,
                name: payload.name,
                productCount: 0,
                accentHex: payload.accentHex,
                affiliateUrl: payload.affiliateUrl,
              },
            ]
          })
          setEditingProductId(null)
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

