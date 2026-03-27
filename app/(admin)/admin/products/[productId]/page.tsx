import { notFound, redirect } from "next/navigation"
import { initialProducts } from "@/lib/admin/mock-data"

type ProductDetailPageProps = {
  params: Promise<{ productId: string }>
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { productId } = await params
  const id = Number.parseInt(productId, 10)
  const product = initialProducts.find((item) => item.id === id)

  if (!product) notFound()
  redirect(`/admin/affiliate-links/${product.groupId}`)
}
