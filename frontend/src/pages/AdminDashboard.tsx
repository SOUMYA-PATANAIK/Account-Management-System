
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Wallet,
  ArrowLeftRight,
  IndianRupee,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import api from '../services/api'
import AdminSidebar from '../components/AdminSidebar'

type Stats = {
  total_users?: number
  total_customers?: number
  total_accounts?: number
  total_transactions?: number
  total_balance?: number | string
  [key: string]: any
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState<Stats>({})
  const [adminName, setAdminName] = useState('Administrator')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [userResponse, statsResponse] = await Promise.all([
        api.get('/auth/me'),
        api.get('/admin/dashboard/stats'),
      ])

      const user = userResponse.data

      if (user.role?.toLowerCase() !== 'admin') {
        navigate('/dashboard')
        return
      }

      setAdminName(user.full_name || user.name || 'Administrator')

      const data = statsResponse.data
      setStats(data.stats || data)
    } catch (err: any) {
      if (err.response?.status === 401) {
        localStorage.removeItem('access_token')
        navigate('/login')
        return
      }

      setError(
        err.response?.data?.detail || 'Unable to load admin dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const getValue = (keys: string[]) => {
    const matchedKey = Object.keys(stats).find((key) =>
      keys.includes(key.toLowerCase())
    )

    return matchedKey ? stats[matchedKey] : 0
  }

  const formatNumber = (value: any) => {
    return Number(value || 0).toLocaleString('en-IN')
  }

  const formatMoney = (value: any) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(value || 0))
  }

  const cards = [
    {
      title: 'Total Customers',
      value: formatNumber(
        getValue(['total_customers', 'total_users', 'customers_count'])
      ),
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'Total Accounts',
      value: formatNumber(
        getValue(['total_accounts', 'accounts_count'])
      ),
      icon: Wallet,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10',
    },
    {
      title: 'Total Transactions',
      value: formatNumber(
        getValue(['total_transactions', 'transactions_count'])
      ),
      icon: ArrowLeftRight,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Total Bank Balance',
      value: formatMoney(
        getValue(['total_balance', 'total_bank_balance', 'bank_balance'])
      ),
      icon: IndianRupee,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ]

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs text-blue-400 font-bold tracking-[2px] mb-2">
              MYBANK ADMINISTRATION
            </p>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-400 mt-2">
              Welcome back, {adminName}
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 bg-[#11182a] border border-white/10 hover:bg-white/10 px-4 py-3 rounded-xl text-sm transition"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-gray-400 py-10 text-center">
            Loading dashboard...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {cards.map((card) => {
                const Icon = card.icon

                return (
                  <div
                    key={card.title}
                    className="bg-[#11182a] border border-white/10 rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between mb-5">
                      <p className="text-gray-400 text-sm">{card.title}</p>
                      <div className={`${card.bg} ${card.color} p-3 rounded-xl`}>
                        <Icon size={21} />
                      </div>
                    </div>

                    <h2 className="text-2xl font-bold break-words">
                      {card.value}
                    </h2>
                  </div>
                )
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-7">
              <div className="bg-[#11182a] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <ShieldCheck className="text-emerald-400" size={24} />
                  <h2 className="font-semibold text-lg">Admin Access</h2>
                </div>
                <p className="text-gray-400 text-sm leading-6">
                  You are logged in as an administrator. You can monitor
                  customers, accounts and banking transactions from this panel.
                </p>
              </div>

              <div className="bg-[#11182a] border border-white/10 rounded-2xl p-6">
                <h2 className="font-semibold text-lg mb-4">
                  Banking Management
                </h2>

                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/admin/customers')}
                    className="w-full text-left bg-[#080c18] hover:bg-white/5 border border-white/10 rounded-xl p-4 text-sm transition"
                  >
                    Manage Customers →
                  </button>

                  <button
                    onClick={() => navigate('/admin/accounts')}
                    className="w-full text-left bg-[#080c18] hover:bg-white/5 border border-white/10 rounded-xl p-4 text-sm transition"
                  >
                    View All Accounts →
                  </button>

                  <button
                    onClick={() => navigate('/admin/transactions')}
                    className="w-full text-left bg-[#080c18] hover:bg-white/5 border border-white/10 rounded-xl p-4 text-sm transition"
                  >
                    View All Transactions →
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
