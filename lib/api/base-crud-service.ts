import { httpRequest } from "@/lib/api/http-client"
import type { BaseAuditableEntity } from "@/lib/types/entity"

export abstract class BaseCrudService<TRequest, TResponse extends BaseAuditableEntity> {
  protected constructor(private readonly resourcePath: string) {}

  create(payload: TRequest, token?: string) {
    return httpRequest<TResponse>(this.resourcePath, {
      method: "POST",
      body: JSON.stringify(payload),
      token,
    })
  }

  findById(id: string, token?: string) {
    return httpRequest<TResponse>(`${this.resourcePath}/${id}`, { token })
  }

  findAll(token?: string) {
    return httpRequest<TResponse[]>(this.resourcePath, { token })
  }

  update(id: string, payload: TRequest, token?: string) {
    return httpRequest<TResponse>(`${this.resourcePath}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      token,
    })
  }

  delete(id: string, token?: string) {
    return httpRequest<void>(`${this.resourcePath}/${id}`, {
      method: "DELETE",
      token,
    })
  }
}
