
import { useEffect, useState } from 'react'
import { Bell, ShieldCheck, Info } from 'lucide-react'
import api from '../services/api'
import PageLayout from '../components/PageLayout'

type User = {
  full_name: string
}

export default function Notifications() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me')
      .then(response => setUser(response.data))
      .catch(error => console.error('Profile loading error:', error))
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageLayout title="Notifications" userName={user?.full_name || 'User'}>
      <div className="bg-[#11182a] border border-white/10 rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-blue-500/10 text-blue-400 p-4 rounded-2xl">
            <Bell size={27} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Your Notifications</h2>
            <p className="text-sm text-slate-400 mt-1">
              Important updates about your account.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-slate-400 py-8">Loading...</p>
        ) : (
          <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 flex items-center justify-center text-slate-400">
              <Bell size={28} />
            </div>
            <h3 className="font-semibold mt-5">You're all caught up!</h3>
            <p className="text-sm text-slate-400 mt-2">
              You don't have any new notifications.
            </p>
          </div>
        )}

        <div className="mt-6 flex items-start gap-3 bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
          <Info size={18} className="text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-400">
            Notifications about account activity and important updates will appear here.
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-emerald-400">
          <ShieldCheck size={15} />
          Your account notifications are private.
        </div>
      </div>
    </PageLayout>
  )
}
