
import { useMemo, useState } from 'react'
import {
  Bell,
  CheckCheck,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  AlertCircle,
  X,
  Check,
} from 'lucide-react'

type Transaction = {
  id: number
  amount: string | number
  transaction_type: string
  status: string
  timestamp: string
}

type Props = {
  transactions: Transaction[]
}

type NotificationItem = {
  id: number
  title: string
  message: string
  timestamp: string
  status: 'success' | 'failed'
  type: string
}

export default function Notifications({ transactions }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const [readIds, setReadIds] = useState<number[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('read_notifications') || '[]'
      )
    } catch {
      return []
    }
  })

  const notifications = useMemo<NotificationItem[]>(() => {
    return transactions.map((transaction) => {
      const type = transaction.transaction_type.toLowerCase()
      const status = transaction.status.toLowerCase()
      const failed = ['failed', 'failure', 'rejected'].includes(status)

      let title = 'Transaction Update'
      let message = 'Your transaction has been processed.'

      if (type === 'deposit') {
        title = failed ? 'Deposit Failed' : 'Deposit Successful'
        message = failed
          ? `Your deposit of Rs. ${Number(transaction.amount).toFixed(2)} could not be completed.`
          : `Rs. ${Number(transaction.amount).toFixed(2)} has been deposited into your account.`
      } else if (type === 'withdrawal') {
        title = failed ? 'Withdrawal Failed' : 'Withdrawal Successful'
        message = failed
          ? `Your withdrawal of Rs. ${Number(transaction.amount).toFixed(2)} could not be completed.`
          : `Rs. ${Number(transaction.amount).toFixed(2)} has been withdrawn from your account.`
      } else if (type === 'transfer') {
        title = failed ? 'Transfer Failed' : 'Transfer Successful'
        message = failed
          ? `Your transfer of Rs. ${Number(transaction.amount).toFixed(2)} could not be completed.`
          : `Your transfer of Rs. ${Number(transaction.amount).toFixed(2)} was processed successfully.`
      }

      return {
        id: transaction.id,
        title,
        message,
        timestamp: transaction.timestamp,
        status: failed ? 'failed' : 'success',
        type,
      }
    })
  }, [transactions])

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length

  const markAsRead = (id: number) => {
    setReadIds((previous) => {
      const updated = previous.includes(id)
        ? previous
        : [...previous, id]

      localStorage.setItem(
        'read_notifications',
        JSON.stringify(updated)
      )

      return updated
    })
  }

  const markAllAsRead = () => {
    const allIds = notifications.map((item) => item.id)
    setReadIds(allIds)

    localStorage.setItem(
      'read_notifications',
      JSON.stringify(allIds)
    )
  }

  const getIcon = (type: string, status: string) => {
    if (status === 'failed') {
      return <AlertCircle size={18} className="text-red-400" />
    }

    if (type === 'deposit') {
      return <ArrowDownLeft size={18} className="text-emerald-400" />
    }

    if (type === 'withdrawal') {
      return <ArrowUpRight size={18} className="text-orange-400" />
    }

    if (type === 'transfer') {
      return <ArrowLeftRight size={18} className="text-blue-400" />
    }

    return <Bell size={18} className="text-slate-400" />
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/10 transition"
        aria-label="Notifications"
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[90vw] bg-[#111827] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div>
              <h3 className="text-white font-semibold">
                Notifications
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {unreadCount} unread notifications
              </p>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  title="Mark all as read"
                  className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg"
                >
                  <CheckCheck size={17} />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 text-slate-400 hover:bg-white/10 rounded-lg"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell size={28} className="mx-auto text-slate-500 mb-3" />
                <p className="text-sm text-slate-300">
                  No notifications yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Your transaction updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => {
                const isRead = readIds.includes(item.id)

                return (
                  <div
                    key={item.id}
                    className={`flex gap-3 p-4 border-b border-white/[0.06] transition ${
                      isRead
                        ? 'bg-transparent'
                        : 'bg-blue-500/[0.06]'
                    }`}
                  >
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-white/[0.06] flex items-center justify-center">
                      {getIcon(item.type, item.status)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-white">
                          {item.title}
                        </p>

                        {!isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.message}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[11px] text-slate-500">
                          {new Date(item.timestamp).toLocaleString('en-IN')}
                        </span>

                        {!isRead && (
                          <button
                            type="button"
                            onClick={() => markAsRead(item.id)}
                            className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300"
                          >
                            <Check size={12} />
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 text-center border-t border-white/10">
              <p className="text-[11px] text-slate-500">
                Showing transaction notifications
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
