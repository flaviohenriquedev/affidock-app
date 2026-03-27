"use client"

import * as React from "react"
import { AdminAddButton } from "@/components/admin/admin-add-button"
import { CreateGroupDialog } from "@/components/admin/create-group-dialog"
import { GroupCard } from "@/components/admin/group-card"
import { initialGroups, initialProducts, nextEntityId, type GroupCardData } from "@/lib/admin/mock-data"

const DELETED_GROUPS_STORAGE_KEY = "affidock.deletedGroupIds"

export default function AffiliateLinksPage() {
  const [groups, setGroups] = React.useState<GroupCardData[]>(initialGroups)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingGroupId, setEditingGroupId] = React.useState<number | null>(null)

  const editingGroup = groups.find((group) => group.id === editingGroupId) ?? null
  const isEditing = editingGroup !== null

  React.useEffect(() => {
    const storedRaw = window.localStorage.getItem(DELETED_GROUPS_STORAGE_KEY)
    if (!storedRaw) return
    const deletedIds = JSON.parse(storedRaw) as number[]
    if (!Array.isArray(deletedIds) || deletedIds.length === 0) return
    setGroups((prev) => prev.filter((group) => !deletedIds.includes(group.id)))
  }, [])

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
                iconSlug: editingGroup.iconSlug,
              }
            : null
        }
        title={isEditing ? "Editar grupo" : "Novo grupo"}
        submitLabel={isEditing ? "Salvar alteracoes" : "Criar grupo"}
        onCreate={(payload) => {
          setGroups((prev) => {
            if (isEditing && editingGroupId !== null) {
              return prev.map((group) =>
                group.id === editingGroupId
                  ? { ...group, name: payload.name, brandHex: payload.brandHex, iconSlug: payload.iconSlug }
                  : group
              )
            }

            return [
              ...prev,
              {
                id: nextEntityId(prev, initialProducts),
                name: payload.name,
                brandHex: payload.brandHex,
                iconSlug: payload.iconSlug,
                productCount: 0,
              },
            ]
          })
          setEditingGroupId(null)
        }}
      />
    </div>
  )
}

