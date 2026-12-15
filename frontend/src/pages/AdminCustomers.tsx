
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  ShieldCheck,
  Mail,
  AlertCircle,
} from 'lucide-react'
import api from '../services/api'
import AdminSidebar from '../components/AdminSidebar'

type Customer = {
  id: number
  name?: string
  full_name?: string
  email: string
  role?: string
  is_active?: boolean
  organization_id?: number
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/users')
      const data = response.data
      const users = Array.isArray(data)
        ? data
        : data.users || data.customers || []

      setCustomers(
        users.filter(
          (user: Customer) =>
            user.role?.toLowerCase() === 'customer'
        )
      )
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to load customers.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const filteredCustomers = useMemo(() => {
    const value = search.toLowerCase()

    return customers.filter((customer) => {
      const name = customer.full_name || customer.name || ''

      return (
        name.toLowerCase().includes(value) ||
        customer.email.toLowerCase().includes(value) ||
        String(customer.id).includes(value)
      )
    })
  }, [customers, search])

  const handleStatusChange = async (customer: Customer) => {
    try {
      setUpdatingId(customer.id)
      setError('')

      const endpoint = customer.is_active
        ? `/admin/users/${customer.id}/deactivate`
        : `/admin/users/${customer.id}/activate`

      await api.patch(endpoint)
      await fetchCustomers()
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to update customer status.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const activeCount = customers.filter((c) => c.is_active).length
  const inactiveCount = customers.length - activeCount

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8">
        <div className="max-w-[1450px] mx-auto space-y-8">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs text-blue-400 font-bold tracking-[3px] mb-2">
                ADMINISTRATION
              </p>
              <h1 className="text-3xl font-bold">Customers</h1>
              <p className="text-gray-400 text-sm mt-2">
                Manage and monitor all registered customers.
              </p>
            </div>

            <button
              onClick={fetchCustomers}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Total Customers</p>
                <Users className="text-blue-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">{customers.length}</h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Active Customers</p>
                <UserCheck className="text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">{activeCount}</h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Inactive Customers</p>
                <UserX className="text-red-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">{inactiveCount}</h2>
            </div>
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#11182a] overflow-hidden">
            <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Customer Directory</h2>
                <p className="text-gray-500 text-sm mt-1">
                  View and manage customer accounts
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customers..."
                  className="w-full bg-[#080c18] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {error && (
              <div className="m-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {loading ? (
              <div className="p-16 text-center text-gray-400">
                <RefreshCw className="animate-spin mx-auto mb-3" />
                Loading customers...
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="p-16 text-center">
                <Users size={35} className="mx-auto text-gray-600 mb-3" />
                <h3 className="text-white font-semibold">
                  No customers found
                </h3>
                <p className="text-gray-500 text-sm mt-2">
                  Customers registered with the customer role will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead className="bg-white/[0.03] text-gray-400 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Customer ID</th>
                      <th className="px-6 py-4">Organization</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {filteredCustomers.map((customer) => {
                      const name =
                        customer.full_name || customer.name || 'Customer'

                      return (
                        <tr key={customer.id} className="hover:bg-white/[0.025] transition">
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium">{name}</p>
                                <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                                  <Mail size={13} />
                                  {customer.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-gray-300">
                            #{customer.id}
                          </td>

                          <td className="px-6 py-5 text-gray-400">
                            {customer.organization_id ?? '—'}
                          </td>

                          <td className="px-6 py-5">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                              customer.is_active
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}>
                              {customer.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <button
                              onClick={() => handleStatusChange(customer)}
                              disabled={updatingId === customer.id}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                                customer.is_active
                                  ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                  : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                              }`}
                            >
                              {updatingId === customer.id
                                ? 'Updating...'
                                : customer.is_active
                                  ? 'Deactivate'
                                  : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-6 py-4 border-t border-white/10 text-xs text-gray-500">
              Showing {filteredCustomers.length} of {customers.length} customers
              <span className="ml-2">
                <ShieldCheck size={13} className="inline text-emerald-400" />
                {' '}Admin access
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
