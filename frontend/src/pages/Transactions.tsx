
import { useEffect, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, RefreshCw } from 'lucide-react'
import api from '../services/api'
import PageLayout from '../components/PageLayout'

type Transaction = {
  id: number
  amount: string | number
  transaction_type: string
  status: string
  timestamp: string
}

type User = {
  full_name: string
}

export default function Transactions() {
  const [user, setUser] = useState<User | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [userRes, transactionRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/transactions/history'),
      ])

      setUser(userRes.data)
      setTransactions(Array.isArray(transactionRes.data) ? transactionRes.data : [])
    } catch {
      setError('Unable to load transaction history.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const money = (amount: string | number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0)

  const date = (value: string) =>
    new Date(value).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

  return (
    <PageLayout title="Transactions" userName={user?.full_name || 'User'}>
      <div className="bg-[#11182a] border border-white/10 rounded-2xl p-6">
        <div className="flex justify-between items-center gap-3">
          <div>
            <h2 className="font-bold text-lg">Transaction History</h2>
            <p className="text-sm text-slate-400 mt-1">
              View all your account transactions.
            </p>
          </div>
          <button
            onClick={loadData}
            className="p-3 rounded-xl bg-blue-600/10 text-blue-400 hover:bg-blue-600/20"
            aria-label="Refresh transactions"
          >
            <RefreshCw size={19} />
          </button>
        </div>

        {loading ? (
          <p className="text-slate-400 text-center py-12">Loading transactions...</p>
        ) : error ? (
          <p className="text-amber-300 text-center py-12">{error}</p>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16">
            <ArrowLeftRight size={32} className="mx-auto text-slate-500 mb-3" />
            <h3 className="font-semibold">No transactions found</h3>
            <p className="text-sm text-slate-400 mt-2">
              Your transaction history will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-7">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase border-b border-white/10">
                <tr>
                  <th className="py-4 pr-4">Transaction</th>
                  <th className="py-4 pr-4">Amount</th>
                  <th className="py-4 pr-4">Date & Time</th>
                  <th className="py-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(item => {
                  const isCredit = ['deposit', 'credit'].includes(
                    item.transaction_type?.toLowerCase()
                  )

                  return (
                    <tr key={item.id} className="border-b border-white/[0.06]">
                      <td className="py-5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2.5 rounded-xl ${
                            isCredit
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-blue-500/10 text-blue-400'
                          }`}>
                            {isCredit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                          </div>
                          <span className="capitalize font-medium">
                            {item.transaction_type}
                          </span>
                        </div>
                      </td>
                      <td className="py-5 pr-4 font-semibold whitespace-nowrap">
                        {money(item.amount)}
                      </td>
                      <td className="py-5 pr-4 text-slate-400 whitespace-nowrap">
                        {date(item.timestamp)}
                      </td>
                      <td className="py-5">
                        <span className="capitalize text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-full">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageLayout>
  )
}
