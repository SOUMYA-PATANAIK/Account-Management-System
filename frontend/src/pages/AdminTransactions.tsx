
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  RefreshCw,
  Search,
  ReceiptText,
  IndianRupee,
  Activity,
  CalendarDays
} from 'lucide-react'

import api from '../services/api'
import AdminSidebar from '../components/AdminSidebar'

type Transaction = {
  id: number
  customer_name: string
  customer_email: string
  transaction_type: string
  amount: number | string
  sender_account_id: number | null
  receiver_account_id: number | null
  status: string
  timestamp: string
}

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const fetchTransactions = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/admin/transactions')
      setTransactions(response.data)
    } catch (err: any) {
      setError(
        err.response?.data?.detail || 'Unable to load transactions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch =
        transaction.customer_name.toLowerCase().includes(search.toLowerCase()) ||
        transaction.customer_email.toLowerCase().includes(search.toLowerCase()) ||
        String(transaction.id).includes(search)

      const matchesFilter =
        filter === 'all' ||
        transaction.transaction_type.toLowerCase() === filter

      return matchesSearch && matchesFilter
    })
  }, [transactions, search, filter])

  const totalAmount = transactions.reduce(
    (sum, transaction) => sum + Number(transaction.amount),
    0
  )

  const depositCount = transactions.filter(
    (t) => t.transaction_type === 'deposit'
  ).length

  const withdrawalCount = transactions.filter(
    (t) => t.transaction_type === 'withdrawal'
  ).length

  const transferCount = transactions.filter(
    (t) => t.transaction_type === 'transfer'
  ).length

  const formatCurrency = (amount: number | string) =>
    Number(amount).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    })

  const formatDate = (date: string) =>
    new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })

  const getTransactionStyle = (type: string) => {
    switch (type.toLowerCase()) {
      case 'deposit':
        return {
          icon: <ArrowDownLeft size={17} />,
          color: 'text-emerald-400',
          bg: 'bg-emerald-400/10'
        }
      case 'withdrawal':
        return {
          icon: <ArrowUpRight size={17} />,
          color: 'text-rose-400',
          bg: 'bg-rose-400/10'
        }
      default:
        return {
          icon: <ArrowLeftRight size={17} />,
          color: 'text-blue-400',
          bg: 'bg-blue-400/10'
        }
    }
  }

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <AdminSidebar />

      <main className="flex-1 min-w-0 p-5 md:p-8">
        <div className="max-w-[1500px] mx-auto space-y-8">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[2px] text-blue-400 mb-2">
                FINANCIAL OPERATIONS
              </p>
              <h1 className="text-3xl font-bold">Transactions</h1>
              <p className="text-slate-400 mt-2">
                Monitor and manage all customer transactions.
              </p>
            </div>

            <button
              onClick={fetchTransactions}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <div className="rounded-2xl border border-white/10 bg-[#111a2d] p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">Total Transactions</p>
                <ReceiptText className="text-blue-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">
                {transactions.length}
              </h2>
              <p className="text-xs text-slate-500 mt-2">All recorded transactions</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111a2d] p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">Total Transaction Value</p>
                <IndianRupee className="text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold mt-4">
                {formatCurrency(totalAmount)}
              </h2>
              <p className="text-xs text-slate-500 mt-2">Combined transaction amounts</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111a2d] p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">Deposits</p>
                <ArrowDownLeft className="text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">{depositCount}</h2>
              <p className="text-xs text-slate-500 mt-2">Customer deposits</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111a2d] p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-400">Withdrawals / Transfers</p>
                <Activity className="text-purple-400" />
              </div>
              <h2 className="text-3xl font-bold mt-4">
                {withdrawalCount + transferCount}
              </h2>
              <p className="text-xs text-slate-500 mt-2">
                {withdrawalCount} withdrawals · {transferCount} transfers
              </p>
            </div>

          </div>

          {/* Transactions Table */}
          <section className="rounded-2xl border border-white/10 bg-[#111a2d] overflow-hidden">

            <div className="p-5 md:p-6 border-b border-white/10">
              <h2 className="text-lg font-semibold">Transaction History</h2>
              <p className="text-sm text-slate-400 mt-1">
                Complete record of banking activity
              </p>

              <div className="flex flex-col md:flex-row gap-3 mt-5">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customer, email or transaction ID..."
                    className="w-full bg-[#080f20] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-[#080f20] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="all">All Transactions</option>
                  <option value="deposit">Deposits</option>
                  <option value="withdrawal">Withdrawals</option>
                  <option value="transfer">Transfers</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="m-5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300">
                {error}
              </div>
            )}

            {loading ? (
              <div className="p-16 text-center text-slate-400">
                Loading transactions...
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="p-16 text-center">
                <ReceiptText size={38} className="mx-auto text-slate-600 mb-4" />
                <p className="text-slate-300 font-medium">
                  No transactions found
                </p>
                <p className="text-sm text-slate-500 mt-2">
                  Transactions will appear here when customers make deposits,
                  withdrawals or transfers.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[950px]">
                  <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-6 py-4">Transaction</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Accounts</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Date & Time</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                    {filteredTransactions.map((transaction) => {
                      const style = getTransactionStyle(
                        transaction.transaction_type
                      )

                      return (
                        <tr
                          key={transaction.id}
                          className="hover:bg-white/[0.025] transition"
                        >
                          <td className="px-6 py-5 font-semibold">
                            #{transaction.id}
                          </td>

                          <td className="px-6 py-5">
                            <p className="font-medium">
                              {transaction.customer_name}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                              {transaction.customer_email}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg ${style.bg} ${style.color}`}>
                              {style.icon}
                              <span className="capitalize text-sm font-medium">
                                {transaction.transaction_type}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5 font-semibold whitespace-nowrap">
                            {formatCurrency(transaction.amount)}
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-400">
                            <p>From: {transaction.sender_account_id ?? '—'}</p>
                            <p className="mt-1">
                              To: {transaction.receiver_account_id ?? '—'}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-400/10 text-emerald-400 capitalize">
                              {transaction.status}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-400 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <CalendarDays size={15} />
                              {formatDate(transaction.timestamp)}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="px-6 py-4 border-t border-white/10 text-sm text-slate-500">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
