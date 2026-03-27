import { BaseCrudService } from "@/lib/api/base-crud-service"
import type { BaseAuditableEntity } from "@/lib/types/entity"

export interface GroupRequest {
  name: string
  brandHex: string
  iconSlug: string
  coverImageUrl?: string | null
}

export interface GroupResponse extends BaseAuditableEntity {
  name: string
  brandHex: string
  iconSlug?: string | null
  coverImageUrl?: string | null
  productCount: number
}

export class GroupService extends BaseCrudService<GroupRequest, GroupResponse> {
  constructor() {
    super("/api/v1/groups")
  }
}

export const groupService = new GroupService()
