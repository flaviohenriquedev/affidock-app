import { redirect } from "next/navigation"

type StoreDetailPageProps = {
  params: Promise<{ storeId: string }>
}

export default async function StoreDetailLegacyRedirectPage({ params }: StoreDetailPageProps) {
  const { storeId } = await params
  redirect(`/admin/affiliate-links/${storeId}`)
}
