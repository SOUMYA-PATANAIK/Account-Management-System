
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

type Props = {
  title: string
  userName: string
  children: ReactNode
}

export default function PageLayout({ title, userName, children }: Props) {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-[#080c18] text-white flex">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <Navbar userName={userName} onLogout={handleLogout} />
        <main className="max-w-[1450px] mx-auto p-5 md:p-8 space-y-7">
          <div>
            <p className="text-xs text-blue-400 font-bold tracking-[2px] mb-2">
              PERSONAL BANKING
            </p>
            <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          </div>
          {children}
        </main>
      </div>
    </div>
  )
}
