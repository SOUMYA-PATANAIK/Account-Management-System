
import { LogOut, Bell } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

type NavbarProps = {
  userName: string
  onLogout: () => void
}

export default function Navbar({ userName, onLogout }: NavbarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/transactions': 'Transactions',
    '/profile': 'My Profile',
    '/notifications': 'Notifications',
  }

  const title = pageTitles[location.pathname] || 'Dashboard'

  return (
    <header className="bg-[#11182a] border-b border-white/10 px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-400">
          Manage your account and banking activity
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          className={`relative p-2 rounded-xl transition ${
            location.pathname === '/notifications'
              ? 'bg-blue-600 text-white'
              : 'text-slate-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Bell size={20} />
        </button>

        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold text-white">{userName}</p>
          <p className="text-xs text-slate-400">Account holder</p>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-sm transition"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </header>
  )
}
