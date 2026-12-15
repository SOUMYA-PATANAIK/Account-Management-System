import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Wallet, ArrowDownLeft, ArrowUpRight, ArrowLeftRight,
  RefreshCw, CreditCard, Copy, Check, CalendarDays,
  Activity, ShieldCheck, Clock3, X, Plus, Send, LockKeyhole,
  Mail, Search, Filter, RotateCcw
} from 'lucide-react'

import AccountStatement from '../components/AccountStatement.tsx'

import Notifications from '../components/Notifications.tsx'


import api from '../services/api'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

type User = {
  full_name: string
  email: string
  role: string
}

type Account = {
  account_number: string
  balance: string | number
  created_at: string
}

type Transaction = {
  id: number
  amount: string | number
  transaction_type: string
  status: string
  timestamp: string
}

type ActionType = 'deposit' | 'withdraw' | 'transfer' | null
type TransactionStep = 'details' | 'otp'

const formatMoney = (amount: string | number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount))

const formatDate = (date: string) =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

export default function Dashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState<User | null>(null)
  const [account, setAccount] = useState<Account | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [accountError, setAccountError] = useState('')
  const [transactionError, setTransactionError] = useState('')
  const [copied, setCopied] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // Transaction history filters
  const [transactionSearch, setTransactionSearch] = useState('')
  const [transactionTypeFilter, setTransactionTypeFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const transactionsPerPage = 5

  // Transaction states
  const [activeAction, setActiveAction] = useState<ActionType>(null)
  const [step, setStep] = useState<TransactionStep>('details')
  const [amount, setAmount] = useState('')
  const [receiverAccount, setReceiverAccount] = useState('')
  const [pin, setPin] = useState('')
  const [otp, setOtp] = useState('')
  const [challengeId, setChallengeId] = useState<number | null>(null)
  const [transactionLoading, setTransactionLoading] = useState(false)
  const [transactionMessage, setTransactionMessage] = useState('')
  const [transactionErrorMessage, setTransactionErrorMessage] = useState('')

  // PIN setup states
  const [showPinSetup, setShowPinSetup] = useState(false)
  const [newPin, setNewPin] = useState('')
  const [pinSetupLoading, setPinSetupLoading] = useState(false)
  const [pinSetupMessage, setPinSetupMessage] = useState('')

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const type = transaction.transaction_type.toLowerCase()
      const status = transaction.status.toLowerCase()
      const search = transactionSearch.trim().toLowerCase()

      const matchesSearch =
        !search ||
        type.includes(search) ||
        status.includes(search) ||
        String(transaction.amount).includes(search) ||
        String(transaction.id).includes(search)

      const normalizedType =
        type === 'withdraw' ? 'withdrawal' : type

      const matchesType =
        transactionTypeFilter === 'all' ||
        normalizedType === transactionTypeFilter

      const transactionDate = new Date(transaction.timestamp)

      const matchesStartDate =
        !startDate ||
        transactionDate >= new Date(`${startDate}T00:00:00`)

      const matchesEndDate =
        !endDate ||
        transactionDate <= new Date(`${endDate}T23:59:59.999`)

      return (
        matchesSearch &&
        matchesType &&
        matchesStartDate &&
        matchesEndDate
      )
    })
  }, [
    transactions,
    transactionSearch,
    transactionTypeFilter,
    startDate,
    endDate,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / transactionsPerPage)
  )

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * transactionsPerPage,
    currentPage * transactionsPerPage
  )

  // Keep current page valid after filtering or refreshing
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const resetFilters = () => {
    setTransactionSearch('')
    setTransactionTypeFilter('all')
    setStartDate('')
    setEndDate('')
    setCurrentPage(1)
  }

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const results = await Promise.allSettled([
          api.get('/auth/me'),
          api.get('/accounts/me'),
          api.get('/transactions/history'),
        ])

        const [userResult, accountResult, transactionResult] = results

        if (userResult.status === 'rejected') {
          localStorage.removeItem('access_token')
          navigate('/login')
          return
        }

        setUser(userResult.value.data)

        if (accountResult.status === 'fulfilled') {
          setAccount(accountResult.value.data)
          setAccountError('')
        } else {
          setAccount(null)
          setAccountError('Account details could not be loaded.')
        }

        if (transactionResult.status === 'fulfilled') {
          setTransactions(transactionResult.value.data)
          setTransactionError('')
        } else {
          setTransactions([])
          setTransactionError('Transaction history could not be loaded.')
        }
      } catch (error) {
        console.error('Dashboard loading error:', error)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    }

    loadDashboard()
  }, [navigate, refreshKey])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshKey(prev => prev + 1)
  }

  const handleCopy = async () => {
    if (!account?.account_number) return

    try {
      await navigator.clipboard.writeText(account.account_number)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      console.error('Could not copy account number')
    }
  }

  const resetTransaction = () => {
    setActiveAction(null)
    setStep('details')
    setAmount('')
    setReceiverAccount('')
    setPin('')
    setOtp('')
    setChallengeId(null)
    setTransactionErrorMessage('')
  }

  const openAction = (action: ActionType) => {
    setActiveAction(action)
    setStep('details')
    setAmount('')
    setReceiverAccount('')
    setPin('')
    setOtp('')
    setChallengeId(null)
    setTransactionMessage('')
    setTransactionErrorMessage('')
  }

  const closeAction = () => {
    if (transactionLoading) return
    resetTransaction()
  }

  // First-time PIN setup
  const handleSetPin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPinSetupMessage('')

    if (!/^\d{6}$/.test(newPin)) {
      setPinSetupMessage('PIN must contain exactly 6 digits.')
      return
    }

    try {
      setPinSetupLoading(true)

      await api.post('/transactions/pin/set', {
        pin: newPin,
      })

      setPinSetupMessage('Transaction PIN set successfully!')
      setShowPinSetup(false)
      setNewPin('')
      setTransactionMessage('Your transaction PIN is ready to use.')
    } catch (err: any) {
      setPinSetupMessage(
        err.response?.data?.detail || 'Could not set transaction PIN.'
      )
    } finally {
      setPinSetupLoading(false)
    }
  }

  // Step 1: Verify PIN and request OTP
  const handleRequestOTP = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setTransactionErrorMessage('')

    if (!activeAction) return

    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setTransactionErrorMessage('Please enter a valid amount.')
      return
    }

    if (!/^\d{6}$/.test(pin)) {
      setTransactionErrorMessage('Enter your 6-digit transaction PIN.')
      return
    }

    if (
      account &&
      (activeAction === 'withdraw' || activeAction === 'transfer') &&
      numericAmount > Number(account.balance)
    ) {
      setTransactionErrorMessage('Insufficient account balance.')
      return
    }

    if (activeAction === 'transfer' && !receiverAccount.trim()) {
      setTransactionErrorMessage('Please enter receiver account number.')
      return
    }

    try {
      setTransactionLoading(true)

      const payload: {
        transaction_type: string
        amount: number
        pin: string
        receiver_account_number?: string
      } = {
        transaction_type: activeAction === 'withdraw'
          ? 'withdrawal'
          : activeAction,
        amount: numericAmount,
        pin,
      }

      if (activeAction === 'transfer') {
        payload.receiver_account_number = receiverAccount.trim()
      }

      const response = await api.post(
        '/transactions/challenge',
        payload
      )

      setChallengeId(response.data.challenge_id)
      setStep('otp')
      setOtp('')
    } catch (err: any) {
      setTransactionErrorMessage(
        err.response?.data?.detail || 'Could not send OTP. Please try again.'
      )
    } finally {
      setTransactionLoading(false)
    }
  }

  // Step 2: Verify OTP and complete transaction
  const handleVerifyOTP = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setTransactionErrorMessage('')

    if (!challengeId) {
      setTransactionErrorMessage('Transaction challenge not found. Start again.')
      return
    }

    if (!/^\d{6}$/.test(otp)) {
      setTransactionErrorMessage('Enter the valid 6-digit OTP.')
      return
    }

    try {
      setTransactionLoading(true)

      await api.post('/transactions/verify-otp', {
        challenge_id: challengeId,
        otp,
      })

      const actionName =
        activeAction!.charAt(0).toUpperCase() + activeAction!.slice(1)

      setTransactionMessage(`${actionName} successful!`)
      resetTransaction()
      setRefreshing(true)
      setRefreshKey(prev => prev + 1)
    } catch (err: any) {
      setTransactionErrorMessage(
        err.response?.data?.detail || 'OTP verification failed.'
      )
    } finally {
      setTransactionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080c18]">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto text-blue-400 mb-4" size={32} />
          <p className="text-slate-400">Preparing your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar
          userName={user?.full_name || 'User'}
          onLogout={handleLogout}
        />

        <main
          id="overview"
          className="max-w-[1450px] mx-auto p-5 md:p-8 space-y-8"
        >
          {/* Welcome */}
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-blue-400 text-xs font-bold tracking-[2px] mb-3">
                <Activity size={16} />
                PERSONAL BANKING
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-white">
                Welcome back, {user?.full_name?.split(' ')[0]}!
              </h1>

              <p className="text-slate-400 mt-2 text-sm">
                Here's what's happening with your account today.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Notifications transactions={transactions} />

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-slate-300 hover:bg-white/10 transition disabled:opacity-50"
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>
          </section>

          {/* Main Cards */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1648cc] via-[#2856db] to-[#713edb] p-7 md:p-9 shadow-2xl shadow-blue-950/40">
              <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/[0.08]" />
              <div className="absolute right-24 -bottom-32 w-64 h-64 rounded-full bg-white/[0.08]" />

              <div className="relative z-10">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">
                      Available Balance
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold mt-5 tracking-tight">
                      {account ? formatMoney(account.balance) : 'Not available'}
                    </h2>
                  </div>

                  <div className="bg-white/15 backdrop-blur-md p-4 rounded-2xl">
                    <Wallet size={29} />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-12 text-sm text-blue-100">
                  <ShieldCheck size={17} />
                  Your account balance
                </div>
              </div>
            </div>

            <div className="bg-[#11182a] rounded-3xl p-7 md:p-9 border border-white/[0.07] hover:border-blue-500/30 transition duration-300">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-sm font-medium">
                    Account Number
                  </p>

                  <h2 className="text-2xl md:text-3xl font-bold text-white mt-5 tracking-wide">
                    {account?.account_number || 'Not available'}
                  </h2>

                  {account?.account_number && (
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-2 text-xs text-blue-400 font-semibold mt-4 hover:text-blue-300 transition"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? 'Copied!' : 'Copy account number'}
                    </button>
                  )}
                </div>

                <div className="bg-blue-500/10 text-blue-400 p-4 rounded-2xl">
                  <CreditCard size={30} />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-8 text-sm text-slate-500">
                <ShieldCheck size={16} />
                Your registered bank account
              </div>
            </div>
          </section>

          {accountError && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-4 rounded-xl text-sm">
              {accountError} Check whether you have created an account.
            </div>
          )}

          {/* Quick Banking Actions */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-white">Quick Banking</h2>
              <p className="text-sm text-slate-400 mt-1">
                Manage your money with a few clicks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <button
                onClick={() => openAction('deposit')}
                disabled={!account}
                className="group flex items-center gap-4 bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 text-left hover:border-emerald-500/40 hover:bg-emerald-500/[0.04] transition disabled:opacity-50"
              >
                <div className="bg-emerald-500/10 text-emerald-400 p-4 rounded-xl group-hover:scale-110 transition">
                  <ArrowDownLeft size={25} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Deposit Money</h3>
                  <p className="text-xs text-slate-400 mt-1">Add money to account</p>
                </div>
                <Plus className="ml-auto text-slate-500" size={19} />
              </button>

              <button
                onClick={() => openAction('withdraw')}
                disabled={!account}
                className="group flex items-center gap-4 bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 text-left hover:border-amber-500/40 hover:bg-amber-500/[0.04] transition disabled:opacity-50"
              >
                <div className="bg-amber-500/10 text-amber-400 p-4 rounded-xl group-hover:scale-110 transition">
                  <ArrowUpRight size={25} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Withdraw Money</h3>
                  <p className="text-xs text-slate-400 mt-1">Withdraw from account</p>
                </div>
                <ArrowUpRight className="ml-auto text-slate-500" size={19} />
              </button>

              <button
                onClick={() => openAction('transfer')}
                disabled={!account}
                className="group flex items-center gap-4 bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 text-left hover:border-blue-500/40 hover:bg-blue-500/[0.04] transition disabled:opacity-50"
              >
                <div className="bg-blue-500/10 text-blue-400 p-4 rounded-xl group-hover:scale-110 transition">
                  <Send size={25} />
                </div>
                <div>
                  <h3 className="font-bold text-white">Transfer Money</h3>
                  <p className="text-xs text-slate-400 mt-1">Send money to another account</p>
                </div>
                <ArrowLeftRight className="ml-auto text-slate-500" size={19} />
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setShowPinSetup(true)
                  setPinSetupMessage('')
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-slate-300 hover:bg-white/10 transition"
              >
                <LockKeyhole size={16} />
                Set Transaction PIN
              </button>
              <AccountStatement
               user={user}
               account={account}
               transactions={transactions}
               />
            </div>

            {transactionMessage && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm flex items-center gap-2">
                <Check size={18} />
                {transactionMessage}
              </div>
            )}
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 hover:border-blue-500/30 transition">
              <div className="flex justify-between items-center">
                <div className="bg-blue-500/10 text-blue-400 p-3 rounded-xl">
                  <Activity size={22} />
                </div>
                <span className="text-[10px] text-slate-500 tracking-widest font-bold">
                  ACCOUNT ACTIVITY
                </span>
              </div>
              <h3 className="text-3xl font-bold text-white mt-6">
                {transactions.length}
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                Recent Transactions Loaded
              </p>
            </div>

            <div className="bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 hover:border-emerald-500/30 transition">
              <div className="flex justify-between items-center">
                <div className="bg-emerald-500/10 text-emerald-400 p-3 rounded-xl">
                  <ShieldCheck size={22} />
                </div>
                <span className="text-[10px] text-slate-500 tracking-widest font-bold">
                  SECURITY
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mt-6 capitalize">
                {user?.role || 'User'}
              </h3>
              <p className="text-sm text-slate-400 mt-1">Account Role</p>
            </div>

            <div className="bg-[#11182a] border border-white/[0.07] rounded-2xl p-6 hover:border-violet-500/30 transition">
              <div className="flex justify-between items-center">
                <div className="bg-violet-500/10 text-violet-400 p-3 rounded-xl">
                  <CalendarDays size={22} />
                </div>
                <span className="text-[10px] text-slate-500 tracking-widest font-bold">
                  ACCOUNT DETAILS
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-6">
                {account?.created_at
                  ? new Date(account.created_at).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Not available'}
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                Account Opening Date
              </p>
            </div>
          </section>

          {/* Profile */}
          <section
            id="profile"
            className="bg-[#11182a] rounded-3xl border border-white/[0.07] p-6 md:p-8"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <ShieldCheck size={24} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">Account Profile</h2>
                <p className="text-sm text-slate-400">
                  Your personal account information
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Full Name
                </p>
                <p className="font-semibold text-slate-200 mt-2">
                  {user?.full_name || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Email Address
                </p>
                <p className="font-semibold text-slate-200 mt-2 break-all">
                  {user?.email || 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Account Role
                </p>
                <p className="font-semibold text-slate-200 mt-2 capitalize">
                  {user?.role || 'N/A'}
                </p>
              </div>
            </div>
          </section>

          {/* Enhanced Transaction History */}
          <section
            id="transactions"
            className="bg-[#11182a] rounded-3xl border border-white/[0.07] overflow-hidden"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-6 md:p-8 border-b border-white/[0.07]">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Transaction History
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Search, filter and track your account activity.
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-400 bg-white/[0.04] border border-white/[0.06] px-3 py-2 rounded-xl">
                <Clock3 size={16} />
                {filteredTransactions.length} Results
              </div>
            </div>

            <div className="p-6 md:p-8">
              {transactionError ? (
                <div className="bg-amber-500/10 text-amber-300 p-4 rounded-xl text-sm">
                  {transactionError}
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="bg-white/[0.04] text-slate-500 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ArrowLeftRight size={28} />
                  </div>
                  <h3 className="font-semibold text-slate-200">
                    No transactions yet
                  </h3>
                  <p className="text-sm text-slate-500 mt-2">
                    Your account transactions will appear here.
                  </p>
                </div>
              ) : (
                <>
                  {/* Search and Filters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
                    <div className="relative">
                      <Search
                        size={17}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        type="text"
                        value={transactionSearch}
                        onChange={e => {
                          setTransactionSearch(e.target.value)
                          setCurrentPage(1)
                        }}
                        placeholder="Search amount, type, status..."
                        className="w-full bg-[#080c18] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="relative">
                      <Filter
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      />
                      <select
                        value={transactionTypeFilter}
                        onChange={e => {
                          setTransactionTypeFilter(e.target.value)
                          setCurrentPage(1)
                        }}
                        className="w-full appearance-none bg-[#080c18] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      >
                        <option value="all">All Transactions</option>
                        <option value="deposit">Deposit</option>
                        <option value="withdrawal">Withdrawal</option>
                        <option value="transfer">Transfer</option>
                      </select>
                    </div>

                    <input
                      type="date"
                      value={startDate}
                      max={endDate || undefined}
                      onChange={e => {
                        setStartDate(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      aria-label="Start date"
                    />

                    <input
                      type="date"
                      value={endDate}
                      min={startDate || undefined}
                      onChange={e => {
                        setEndDate(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                      aria-label="End date"
                    />
                  </div>

                  <div className="flex justify-between items-center mb-5">
                    <p className="text-xs text-slate-500">
                      Showing {filteredTransactions.length} matching transactions
                    </p>

                    <button
                      onClick={resetFilters}
                      className="flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition"
                    >
                      <RotateCcw size={14} />
                      Clear Filters
                    </button>
                  </div>

                  {/* Transactions Table */}
                  {paginatedTransactions.length === 0 ? (
                    <div className="text-center py-12">
                      <Search size={28} className="mx-auto text-slate-600 mb-3" />
                      <h3 className="font-semibold text-slate-200">
                        No matching transactions
                      </h3>
                      <p className="text-sm text-slate-500 mt-2">
                        Try changing your search or filters.
                      </p>
                      <button
                        onClick={resetFilters}
                        className="mt-4 px-4 py-2 rounded-lg bg-blue-600/20 text-blue-400 text-sm hover:bg-blue-600/30"
                      >
                        Clear Filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-slate-500 border-b border-white/[0.07]">
                            <th className="pb-4 pr-4 font-semibold">Transaction</th>
                            <th className="pb-4 pr-4 font-semibold">Amount</th>
                            <th className="pb-4 pr-4 font-semibold">Date & Time</th>
                            <th className="pb-4 font-semibold">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedTransactions.map(transaction => {
                            const type = transaction.transaction_type.toLowerCase()
                            const isDeposit = type === 'deposit'
                            const isTransfer = type === 'transfer'
                            const isSuccess = transaction.status.toLowerCase() === 'success'

                            return (
                              <tr
                                key={transaction.id}
                                className="border-b last:border-0 border-white/[0.06] hover:bg-white/[0.025] transition"
                              >
                                <td className="py-5 pr-4">
                                  <div className="flex items-center gap-3">
                                    <div className={`p-2.5 rounded-xl ${
                                      isDeposit
                                        ? 'bg-emerald-500/10 text-emerald-400'
                                        : isTransfer
                                        ? 'bg-violet-500/10 text-violet-400'
                                        : 'bg-blue-500/10 text-blue-400'
                                    }`}>
                                      {isDeposit
                                        ? <ArrowDownLeft size={19} />
                                        : isTransfer
                                        ? <ArrowLeftRight size={19} />
                                        : <ArrowUpRight size={19} />}
                                    </div>

                                    <span className="font-semibold text-slate-200 capitalize">
                                      {type}
                                    </span>
                                  </div>
                                </td>

                                <td className="py-5 pr-4 font-bold text-slate-200 whitespace-nowrap">
                                  {formatMoney(transaction.amount)}
                                </td>

                                <td className="py-5 pr-4 text-slate-400 whitespace-nowrap">
                                  {formatDate(transaction.timestamp)}
                                </td>

                                <td className="py-5">
                                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${
                                    isSuccess
                                      ? 'bg-emerald-500/10 text-emerald-400'
                                      : 'bg-amber-500/10 text-amber-400'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                      isSuccess ? 'bg-emerald-400' : 'bg-amber-400'
                                    }`} />
                                    {transaction.status}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination */}
                  {filteredTransactions.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-5 border-t border-white/[0.07]">
                      <p className="text-xs text-slate-500">
                        Showing {(currentPage - 1) * transactionsPerPage + 1}
                        {' - '}
                        {Math.min(
                          currentPage * transactionsPerPage,
                          filteredTransactions.length
                        )}
                        {' of '}
                        {filteredTransactions.length} transactions
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
                          disabled={currentPage === 1}
                          className="px-4 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-sm text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                        >
                          Previous
                        </button>

                        <span className="text-sm text-slate-400 px-2">
                          Page {currentPage} of {totalPages}
                        </span>

                        <button
                          onClick={() => setCurrentPage(page => Math.min(totalPages, page + 1))}
                          disabled={currentPage >= totalPages}
                          className="px-4 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-sm text-slate-300 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          <footer className="text-center text-xs text-slate-600 py-4">
            MyBank Account Management System · Secure Banking Experience
          </footer>
        </main>
      </div>

      {/* PIN Setup Modal */}
      {showPinSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#11182a] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-xl font-bold">Set Transaction PIN</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Create your 6-digit security PIN.
                </p>
              </div>
              <button
                onClick={() => setShowPinSetup(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSetPin} className="space-y-5">
              <div>
                <label className="block text-sm text-slate-300 mb-2">
                  New 6-digit PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={e => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit PIN"
                  required
                  className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </div>

              {pinSetupMessage && (
                <p className="text-sm text-red-400">{pinSetupMessage}</p>
              )}

              <button
                type="submit"
                disabled={pinSetupLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 font-semibold disabled:opacity-50"
              >
                {pinSetupLoading ? 'Setting PIN...' : 'Save Transaction PIN'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Transaction Modal */}
      {activeAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#11182a] border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white capitalize">
                  {step === 'details'
                    ? `${activeAction} Money`
                    : 'Verify Transaction'}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {step === 'details'
                    ? 'Enter transaction details and your PIN.'
                    : 'Enter the 6-digit OTP from your verification source.'}
                </p>
              </div>

              <button
                onClick={closeAction}
                disabled={transactionLoading}
                className="p-2 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white transition disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
              <p className="text-xs text-blue-300">Available Balance</p>
              <p className="text-xl font-bold text-white mt-1">
                {account ? formatMoney(account.balance) : 'Not available'}
              </p>
            </div>

            {step === 'details' ? (
              <form onSubmit={handleRequestOTP} className="space-y-5">

                {activeAction === 'transfer' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Receiver Account Number
                    </label>
                    <input
                      type="text"
                      value={receiverAccount}
                      onChange={e => setReceiverAccount(e.target.value)}
                      placeholder="Enter receiver account number"
                      required
                      className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 outline-none focus:border-blue-500 transition"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    required
                    className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 outline-none focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Transaction PIN
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pin}
                      onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit PIN"
                      required
                      className="w-full bg-[#080c18] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white placeholder:text-slate-600 outline-none focus:border-blue-500 transition"
                    />
                  </div>
                </div>

                {transactionErrorMessage && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">
                    {transactionErrorMessage}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeAction}
                    disabled={transactionLoading}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={transactionLoading}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {transactionLoading ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail size={17} />
                        Send OTP
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-5">
                <div className="text-center py-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-3">
                    <ShieldCheck size={28} />
                  </div>
                  <p className="text-sm text-slate-300">
                    Enter the OTP to authorize your transaction.
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    OTP expires in 5 minutes.
                  </p>
                  {import.meta.env.VITE_OTP_MODE === 'local' && (
                    <p className="text-xs text-amber-400 mt-2">
                      Development mode: Check your backend terminal for OTP.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    6-digit OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter OTP"
                    required
                    className="w-full bg-[#080c18] border border-white/10 rounded-xl px-4 py-4 text-white text-center text-2xl tracking-[10px] placeholder:text-slate-600 placeholder:text-base placeholder:tracking-normal outline-none focus:border-blue-500 transition"
                  />
                </div>

                {transactionErrorMessage && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm">
                    {transactionErrorMessage}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details')
                      setOtp('')
                      setChallengeId(null)
                      setTransactionErrorMessage('')
                    }}
                    disabled={transactionLoading}
                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition disabled:opacity-50"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={transactionLoading || otp.length !== 6}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {transactionLoading ? (
                      <>
                        <RefreshCw size={17} className="animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Check size={17} />
                        Verify & Pay
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
