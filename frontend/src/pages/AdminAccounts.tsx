
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Wallet,
  RefreshCw,
  IndianRupee,
  Users,
  Activity,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'
import api from '../services/api'
import AdminSidebar from '../components/AdminSidebar'

type Account = {
  id: number
  user_id: number
  account_number: string
  balance: string
  created_at: string
  user: {
    id: number
    full_name: string
    email: string
  }
}

export default function AdminAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/accounts')
      setAccounts(response.data)
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to load accounts.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAccounts()
  }, [])

  const filteredAccounts = useMemo(() => {
    const value = search.toLowerCase()

    return accounts.filter((account) =>
      account.account_number.toLowerCase().includes(value) ||
      account.user?.full_name?.toLowerCase().includes(value) ||
      account.user?.email?.toLowerCase().includes(value) ||
      String(account.user_id).includes(value)
    )
  }, [accounts, search])

  const totalBalance = accounts.reduce(
    (sum, account) => sum + Number(account.balance || 0),
    0
  )

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount)

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8">
        <div className="max-w-[1450px] mx-auto space-y-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs text-blue-400 font-bold tracking-[3px] mb-2">
                ADMINISTRATION
              </p>
              <h1 className="text-3xl font-bold">Bank Accounts</h1>
              <p className="text-gray-400 text-sm mt-2">
                Monitor all customer bank accounts and balances.
              </p>
            </div>

            <button
              onClick={fetchAccounts}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Total Accounts</p>
                <Wallet className="text-blue-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">
                {accounts.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Total Bank Balance</p>
                <IndianRupee className="text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold mt-4">
                {formatCurrency(totalBalance)}
              </h2>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11182a] p-5">
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-sm">Account Holders</p>
                <Users className="text-purple-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">
                {new Set(accounts.map((a) => a.user_id)).size}
              </h2>
            </div>
          </div>

          {/* Accounts Table */}
          <section className="rounded-2xl border border-white/10 bg-[#11182a] overflow-hidden">

            <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">All Accounts</h2>
                <p className="text-gray-500 text-sm mt-1">
                  Complete account directory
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
                  placeholder="Search account or customer..."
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
                Loading accounts...
              </div>
            ) : filteredAccounts.length === 0 ? (
              <div className="p-16 text-center">
                <Wallet size={35} className="mx-auto text-gray-600 mb-3" />
                <h3 className="font-semibold">No accounts found</h3>
                <p className="text-gray-500 text-sm mt-2">
                  Try another search term.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[850px]">
                  <thead className="bg-white/[0.03] text-gray-400 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Account Holder</th>
                      <th className="px-6 py-4">Account Number</th>
                      <th className="px-6 py-4">Account ID</th>
                      <th className="px-6 py-4">Balance</th>
                      <th className="px-6 py-4">Created On</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {filteredAccounts.map((account) => (
                      <tr
                        key={account.id}
                        className="hover:bg-white/[0.025] transition"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center font-bold">
                              {account.user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div>
                              <p className="font-medium">
                                {account.user?.full_name || 'Unknown'}
                              </p>
                              <p className="text-gray-500 text-sm mt-1">
                                {account.user?.email || '—'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5 text-gray-300 font-mono">
                          {account.account_number}
                        </td>

                        <td className="px-6 py-5 text-gray-400">
                          #{account.id}
                        </td>

                        <td className="px-6 py-5">
                          <span className="text-emerald-400 font-semibold">
                            {formatCurrency(Number(account.balance))}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-gray-400">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {formatDate(account.created_at)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-6 py-4 border-t border-white/10 text-xs text-gray-500 flex items-center justify-between">
              <span>
                Showing {filteredAccounts.length} of {accounts.length} accounts
              </span>
              <span className="flex items-center gap-1">
                <Activity size={14} className="text-emerald-400" />
                Live API Data
              </span>
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
