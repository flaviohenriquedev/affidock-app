import { BaseCrudService } from "@/lib/api/base-crud-service"
import type { BaseAuditableEntity } from "@/lib/types/entity"

export interface ProductRequest {
  groupId: string
  name: string
  accentHex: string
  affiliateUrl: string
}

export interface ProductResponse extends BaseAuditableEntity {
  groupId: string
  name: string
  accentHex: string
  affiliateUrl: string
}

export class ProductService extends BaseCrudService<ProductRequest, ProductResponse> {
  constructor() {
    super("/api/v1/products")
  }
}

export const productService = new ProductService()
