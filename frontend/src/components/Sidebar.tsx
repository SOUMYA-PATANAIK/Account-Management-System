
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  UserRound,
  Wallet,
} from 'lucide-react'

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
  { name: 'My Profile', path: '/profile', icon: UserRound },
]

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#11182a] text-white p-6 hidden md:flex flex-col border-r border-white/10">
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-blue-600 p-2.5 rounded-xl">
          <Wallet size={23} />
        </div>
        <div>
          <span className="text-xl font-bold">MyBank</span>
          <p className="text-[10px] text-slate-400 tracking-widest">
            DIGITAL BANKING
          </p>
        </div>
      </div>

      <p className="text-xs text-slate-500 uppercase tracking-widest mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {navItems.map(item => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3.5 rounded-xl text-sm transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto text-xs text-slate-500 border-t border-white/10 pt-5">
        Account Management System
      </div>
    </aside>
  )
}
