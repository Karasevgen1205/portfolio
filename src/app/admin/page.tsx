import { AdminDashboardPage } from '@/_pages/admin-dashboard'

export default async function AdminRoute({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>
}) {
  const { notice } = await searchParams

  return <AdminDashboardPage notice={notice} />
}
