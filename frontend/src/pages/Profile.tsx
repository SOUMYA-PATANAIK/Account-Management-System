
import { useEffect, useState } from 'react'
import { UserRound, Mail, Save } from 'lucide-react'
import api from '../services/api'
import PageLayout from '../components/PageLayout'

type User = {
  full_name: string
  email: string
  role: string
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get('/users/profile')
        setUser(response.data)
        setFullName(response.data.full_name || '')
        setEmail(response.data.email || '')
      } catch {
        setError('Unable to load profile details.')
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const saveProfile = async () => {
    try {
      setSaving(true)
      setMessage('')
      setError('')

      const response = await api.patch('/users/profile', {
        full_name: fullName,
        email: email,
      })

      setUser(response.data)
      setFullName(response.data.full_name)
      setEmail(response.data.email)
      setMessage('Profile updated successfully.')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageLayout title="My Profile" userName={user?.full_name || 'User'}>
      <div className="max-w-3xl bg-[#11182a] border border-white/10 rounded-2xl p-6 md:p-8">
        {loading ? (
          <p className="text-slate-400 py-8">Loading profile...</p>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-blue-600/15 text-blue-400 flex items-center justify-center">
                <UserRound size={30} />
              </div>
              <div>
                <h2 className="text-xl font-bold">{user?.full_name}</h2>
                <p className="text-sm text-slate-400 capitalize">
                  {user?.role || 'User'}
                </p>
              </div>
            </div>

            {message && (
              <p className="mb-5 p-3 rounded-xl bg-emerald-500/10 text-emerald-400 text-sm">
                {message}
              </p>
            )}

            {error && (
              <p className="mb-5 p-3 rounded-xl bg-red-500/10 text-red-400 text-sm">
                {error}
              </p>
            )}

            <div className="space-y-5">
              <div>
                <label className="block text-sm text-slate-400 mb-2">Full Name</label>
                <div className="relative">
                  <UserRound className="absolute left-4 top-3.5 text-slate-500" size={18} />
                  <input
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full bg-[#080c18] border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-slate-500" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full bg-[#080c18] border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">Account Role</label>
                <input
                  value={user?.role || 'User'}
                  disabled
                  className="w-full bg-[#080c18] border border-white/10 rounded-xl py-3 px-4 text-slate-500 capitalize"
                />
              </div>

              <button
                onClick={saveProfile}
                disabled={saving || !fullName.trim() || !email.trim()}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold text-sm transition"
              >
                <Save size={17} />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  )
}
