
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Wallet,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  UserRound,
  ArrowUpRight,
  Sparkles
} from 'lucide-react'
import api from '../services/api'

type Role = 'admin' | 'customer'

export default function Login() {
  const navigate = useNavigate()

  const [selectedRole, setSelectedRole] = useState<Role>('customer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [mousePosition, setMousePosition] = useState({
    x: 50,
    y: 50
  })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()

    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100
    })
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const formData = new URLSearchParams()
      formData.append('username', email.trim())
      formData.append('password', password)

      const response = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })

      const token = response.data.access_token

      if (!token) {
        throw new Error('Login token not received.')
      }

      localStorage.setItem('access_token', token)

      // Verify actual role from backend
      const userResponse = await api.get('/auth/me')
      const actualRole = String(userResponse.data.role || '').toLowerCase()

      if (actualRole !== selectedRole) {
        localStorage.removeItem('access_token')

        setError(
          `This account is registered as ${actualRole || 'another role'}. Please select the correct login option.`
        )
        return
      }

      if (actualRole === 'admin') {
        navigate('/admin/dashboard')
      } else if (actualRole === 'customer') {
        navigate('/dashboard')
      } else {
        localStorage.removeItem('access_token')
        setError('Invalid account role.')
      }

    } catch (err: any) {
      localStorage.removeItem('access_token')

      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to login. Please check your credentials.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen overflow-hidden bg-[#070B17] text-white flex items-center justify-center px-4 py-10"
    >
      {/* Cursor-following glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-300"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(37,99,235,0.16), transparent 35%)`
        }}
      />

      {/* Animated background orbs */}
      <motion.div
        animate={{
          x: [0, 60, -30, 0],
          y: [0, -50, 30, 0],
          scale: [1, 1.2, 0.9, 1]
        }}
        transition={{ duration: 15, repeat: Infinity }}
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/20 blur-[110px]"
      />

      <motion.div
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 40, -30, 0],
          scale: [1, 0.9, 1.2, 1]
        }}
        transition={{ duration: 18, repeat: Infinity }}
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-purple-600/20 blur-[110px]"
      />

      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '45px 45px'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Branding */}
        <div className="text-center mb-8">
          <motion.div
            whileHover={{ rotate: 8, scale: 1.08 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-xl shadow-blue-600/20 mb-4"
          >
            <Wallet size={30} />
          </motion.div>

          <h1 className="text-3xl font-bold tracking-tight">
            My<span className="text-blue-400">Bank</span>
          </h1>

          <p className="text-slate-400 text-sm mt-2">
            Secure Banking. Smarter Experience.
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-3xl border border-white/10 bg-[#111827]/80 backdrop-blur-2xl shadow-2xl shadow-black/40 p-7 sm:p-9">

          <div className="mb-7">
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold tracking-[2px] mb-3">
              <Sparkles size={15} />
              SECURE ACCESS
            </div>

            <h2 className="text-2xl font-bold">Welcome Back</h2>

            <p className="text-slate-400 text-sm mt-2">
              Sign in to access your banking workspace.
            </p>
          </div>

          {/* Role Selector */}
          <div className="mb-6">
            <label className="text-sm font-medium text-slate-300 mb-3 block">
              Continue as
            </label>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('admin')
                  setError('')
                }}
                className={`relative rounded-xl p-4 border transition-all duration-300 ${
                  selectedRole === 'admin'
                    ? 'border-blue-500 bg-blue-500/15 shadow-lg shadow-blue-500/10'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/25'
                }`}
              >
                <ShieldCheck
                  size={23}
                  className={`mx-auto mb-2 ${
                    selectedRole === 'admin'
                      ? 'text-blue-400'
                      : 'text-slate-400'
                  }`}
                />

                <p className="font-semibold text-sm">Admin</p>

                <p className="text-[11px] text-slate-400 mt-1">
                  Manage system
                </p>

                {selectedRole === 'admin' && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('customer')
                  setError('')
                }}
                className={`relative rounded-xl p-4 border transition-all duration-300 ${
                  selectedRole === 'customer'
                    ? 'border-purple-500 bg-purple-500/15 shadow-lg shadow-purple-500/10'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/25'
                }`}
              >
                <UserRound
                  size={23}
                  className={`mx-auto mb-2 ${
                    selectedRole === 'customer'
                      ? 'text-purple-400'
                      : 'text-slate-400'
                  }`}
                />

                <p className="font-semibold text-sm">Customer</p>

                <p className="text-[11px] text-slate-400 mt-1">
                  Personal banking
                </p>

                {selectedRole === 'customer' && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-purple-400" />
                )}
              </button>

            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-white/10 bg-[#080F20] py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 placeholder:text-slate-600"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-300 mb-2 block">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/10 bg-[#080F20] py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 placeholder:text-slate-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="group relative overflow-hidden w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-3.5 font-semibold shadow-lg shadow-blue-600/20 transition disabled:opacity-60"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              <span className="relative flex items-center justify-center gap-2">
                {loading ? 'Authenticating...' : 'Sign In'}
                {!loading && <ArrowUpRight size={18} />}
              </span>
            </motion.button>

          </form>

          {/* Customer Registration */}
          <div className="mt-7 text-center border-t border-white/10 pt-6">
            <p className="text-sm text-slate-400">
              New customer?{' '}
              <Link
                to="/register"
                className="text-blue-400 font-semibold hover:text-blue-300 transition"
              >
                Create an account
              </Link>
            </p>
          </div>

        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          <Lock size={12} className="inline mr-1" />
          Protected with secure authentication
        </p>

      </motion.div>
    </div>
  )
}
