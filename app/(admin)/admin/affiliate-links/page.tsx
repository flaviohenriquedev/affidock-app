"use client"

import * as React from "react"
import { useSession } from "next-auth/react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateGroupDialog, type CreateGroupPayload } from "@/components/admin/create-group-dialog"
import { GroupCard, type GroupCardData } from "@/components/admin/group-card"
import { showApiToast } from "@/lib/api/toast-api-error"
import { groupService } from "@/lib/api/services/group-service"
import { useDeferredSkeleton } from "@/hooks/use-deferred-skeleton"

export default function AffiliateLinksPage() {
  const { data: session, status } = useSession()
  const [groups, setGroups] = React.useState<GroupCardData[]>([])
  const [loading, setLoading] = React.useState(true)
  const showSkeleton = useDeferredSkeleton(loading)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingGroupId, setEditingGroupId] = React.useState<string | null>(null)

  const editingGroup = groups.find((group) => group.id === editingGroupId) ?? null
  const isEditing = editingGroup !== null

  React.useEffect(() => {
    async function loadGroups() {
      if (status !== "authenticated" || !session?.backendAccessToken) {
        if (status !== "loading") setLoading(false)
        return
      }
      try {
        const response = await groupService.findAll(session.backendAccessToken)
        setGroups(
          response.map((group) => ({
            id: group.id,
            name: group.name,
            productCount: group.productCount,
            brandHex: group.brandHex,
            iconSlug: group.iconSlug ?? "",
            coverImageUrl: group.coverImageUrl ?? null,
          }))
        )
      } catch (error) {
        showApiToast(error)
      } finally {
        setLoading(false)
      }
    }

    loadGroups()
  }, [session?.backendAccessToken, status])

  async function handleSubmitGroup(payload: CreateGroupPayload) {
    if (!session?.backendAccessToken) return

    try {
      if (isEditing && editingGroupId) {
        const updated = await groupService.update(editingGroupId, payload, session.backendAccessToken)
        setGroups((prev) =>
          prev.map((group) =>
            group.id === editingGroupId
              ? {
                  id: updated.id,
                  name: updated.name,
                  productCount: updated.productCount,
                  brandHex: updated.brandHex,
                  iconSlug: updated.iconSlug ?? "",
                  coverImageUrl: updated.coverImageUrl ?? null,
                }
              : group
          )
        )
      } else {
        const created = await groupService.create(payload, session.backendAccessToken)
        setGroups((prev) => [
          ...prev,
          {
            id: created.id,
            name: created.name,
            productCount: created.productCount,
            brandHex: created.brandHex,
            iconSlug: created.iconSlug ?? "",
            coverImageUrl: created.coverImageUrl ?? null,
          },
        ])
      }
      setEditingGroupId(null)
    } catch (error) {
      showApiToast(error)
      throw error
    }
  }

  function GroupCardSkeleton({ index }: { index: number }) {
    return (
      <div key={`group-skeleton-${index}`} className="flex min-w-0 items-stretch gap-1.5" aria-hidden>
        <div className="bg-card min-w-0 flex-1 overflow-hidden rounded-lg border border-border/80 shadow-sm">
          <div className="relative flex aspect-[9/10] w-full items-center justify-center bg-muted/30 px-4 py-5 sm:px-5 sm:py-6">
            <div className="shimmer size-11 rounded-xl bg-muted/60 sm:size-12" />
          </div>
          <div className="space-y-1.5 p-3 pt-2">
            <div className="shimmer h-4 w-3/4 rounded bg-muted/60" />
            <div className="shimmer h-3.5 w-1/2 rounded bg-muted/50" />
          </div>
        </div>
        <div className="flex shrink-0 flex-col justify-center gap-1 py-1">
          <div className="shimmer size-6 rounded-full bg-muted/55" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Links Afiliados</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Organize seus grupos de links por nicho, parceiro ou estratégia.
          </p>
        </div>
        <AdminAddButton label="Novo grupo" onClick={() => setCreateOpen(true)} />
      </header>

      {showSkeleton ? (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <GroupCardSkeleton key={index} index={index} />
          ))}
        </section>
      ) : loading ? null : groups.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-sm font-medium">Nenhum grupo cadastrado ainda.</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Clique em <span className="font-medium">Novo grupo</span> para criar o primeiro.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              href={`/admin/affiliate-links/${group.id}`}
              onEdit={(selectedGroup) => {
                setEditingGroupId(selectedGroup.id)
                setCreateOpen(true)
              }}
            />
          ))}
        </section>
      )}

      <CreateGroupDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open)
          if (!open) setEditingGroupId(null)
        }}
        initialGroup={
          editingGroup
            ? {
                name: editingGroup.name,
                brandHex: editingGroup.brandHex,
                iconSlug: editingGroup.iconSlug ?? "",
                coverImageUrl: editingGroup.coverImageUrl ?? null,
              }
            : null
        }
        title={isEditing ? "Editar grupo" : "Novo grupo"}
        submitLabel={isEditing ? "Salvar alteracoes" : "Criar grupo"}
        onCreate={handleSubmitGroup}
      />
    </div>
  )
}

