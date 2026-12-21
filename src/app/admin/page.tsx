import { isAdminAuthenticated, isUsingDefaultPassword } from '@/lib/auth'
import { getStoreSettings, listCoupons, listProducts } from '@/lib/db'
import AdminLogin from '@/components/AdminLogin'
import AdminDashboard from '@/components/AdminDashboard'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const authed = await isAdminAuthenticated()

  if (!authed) {
    return <AdminLogin isDefaultPassword={isUsingDefaultPassword()} />
  }

  const [products, coupons, settings] = await Promise.all([
    listProducts({ onlyActive: false }),
    listCoupons(),
    getStoreSettings(),
  ])

  return (
    <AdminDashboard
      initialProducts={products}
      initialCoupons={coupons}
      initialSettings={settings}
      isDefaultPassword={isUsingDefaultPassword()}
    />
  )
}
