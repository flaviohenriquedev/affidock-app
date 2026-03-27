export enum EntityStatus {
  ATIVO = "ATIVO",
  INATIVO = "INATIVO",
  DELETADO = "DELETADO",
}

export interface BaseEntity {
  id: string
  status: EntityStatus
}

export interface BaseAuditableEntity extends BaseEntity {
  createdBy: string
  createdAt: string
  updatedBy: string
  updatedAt: string
}
