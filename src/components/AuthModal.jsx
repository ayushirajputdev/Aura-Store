import { useEffect, useState } from 'react'
import { MapPin, ShieldCheck, Sparkles, User, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function AuthModal() {
  const { authModal, setAuthModal, login, register } = useStore()

  // Top-level mode: 'user' | 'admin'
  const [accountMode, setAccountMode] = useState('user')
  // Sub-tab inside User Mode: 'login' | 'register'
  const [userAction, setUserAction] = useState('login')

  // User form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [phone, setPhone] = useState('')

  // Admin form state
  const [adminEmail, setAdminEmail] = useState('admin@store.com')
  const [adminPassword, setAdminPassword] = useState('')

  const [error, setError] = useState('')

  useEffect(() => {
    if (authModal.open) {
      if (authModal.mode === 'admin') {
        setAccountMode('admin')
      } else if (authModal.mode === 'register') {
        setAccountMode('user')
        setUserAction('register')
      } else {
        setAccountMode('user')
        setUserAction('login')
      }
      setError('')
    }
  }, [authModal.open, authModal.mode])

  if (!authModal.open) return null

  const switchAccountMode = (next) => {
    setAccountMode(next)
    setError('')
  }

  const handleUserSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (userAction === 'login') {
      const res = login(email, password)
      if (!res.ok) setError(res.error)
    } else {
      if (password.length < 5) {
        setError('Password must be at least 5 characters.')
        return
      }
      if (!deliveryAddress.trim()) {
        setError('Please enter your delivery address.')
        return
      }
      const res = register({ name, email, password, phone, deliveryAddress })
      if (!res.ok) setError(res.error)
    }
  }

  const handleAdminSubmit = (e) => {
    e.preventDefault()
    setError('')
    const res = login(adminEmail, adminPassword, { requireAdmin: true })
    if (!res.ok) setError(res.error)
  }

  const handleDemoUser = () => {
    setError('')
    const res = login('maya@aurastore.com', 'aura123')
    if (!res.ok) setError(res.error)
  }

  const handleDemoAdmin = () => {
    setError('')
    const res = login('admin@store.com', 'admin123', { requireAdmin: true })
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#263238]/50 backdrop-blur-[2px]"
        onClick={() => setAuthModal({ open: false, mode: 'user' })}
      />

      <div
        className="relative w-full max-w-md bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#DDD3C2] overflow-hidden animate-fade-in-up max-h-[92vh] flex flex-col"
        role="dialog"
        aria-label={accountMode === 'admin' ? 'Admin Mode Sign In' : 'User Mode Sign In'}
      >
        {/* Teal Header */}
        <div className="bg-[#006D77] text-[#FFFDF9] px-6 py-5 flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-2xl">
              {accountMode === 'admin'
                ? 'Admin Portal'
                : userAction === 'login'
                  ? 'Welcome back'
                  : 'Create account'}
            </h2>
            <p className="text-xs text-[#E6F2F1]/85 mt-0.5">
              {accountMode === 'admin'
                ? 'Sign in to manage catalog, orders & analytics.'
                : 'Shop faster, track orders & save your wishlist.'}
            </p>
          </div>
          <button
            onClick={() => setAuthModal({ open: false, mode: 'user' })}
            className="p-1.5 rounded-full hover:bg-[#00555E] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {/* Primary Mode Tabs: User Mode / Admin Mode */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EDE4D3] rounded-2xl">
            <button
              type="button"
              onClick={() => switchAccountMode('user')}
              className={`h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                accountMode === 'user'
                  ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                  : 'text-[#546E7A] hover:text-[#263238]'
              }`}
            >
              <User size={15} />
              User Mode
            </button>
            <button
              type="button"
              onClick={() => switchAccountMode('admin')}
              className={`h-10 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                accountMode === 'admin'
                  ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                  : 'text-[#546E7A] hover:text-[#263238]'
              }`}
            >
              <ShieldCheck size={15} />
              Admin Mode
            </button>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F0] border border-[#E6B8AE] text-xs font-medium text-[#A43E2D]">
              {error}
            </div>
          )}

          {/* USER MODE */}
          {accountMode === 'user' ? (
            <div className="space-y-4">
              {/* Sub-toggle: Login / Register */}
              <div className="flex items-center gap-2 border-b border-[#EDE4D3] pb-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setUserAction('login')
                    setError('')
                  }}
                  className={`flex-1 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                    userAction === 'login'
                      ? 'bg-[#E6F2F1] text-[#006D77]'
                      : 'text-[#78909C] hover:text-[#263238]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserAction('register')
                    setError('')
                  }}
                  className={`flex-1 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer ${
                    userAction === 'register'
                      ? 'bg-[#E6F2F1] text-[#006D77]'
                      : 'text-[#78909C] hover:text-[#263238]'
                  }`}
                >
                  Register
                </button>
              </div>

              <form onSubmit={handleUserSubmit} className="space-y-3">
                {userAction === 'register' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>

                {userAction === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                        Delivery Address
                      </label>
                      <div className="relative">
                        <MapPin
                          size={15}
                          className="absolute left-3 top-3 text-[#78909C] pointer-events-none"
                        />
                        <textarea
                          required
                          rows={2}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="418 Pacific Ave, Apt 3B, San Francisco, CA 94133"
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77] resize-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                        Phone (optional)
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (415) 555-0100"
                        className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="w-full h-11 mt-1 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  {userAction === 'login' ? 'Sign In as User' : 'Create User Account'}
                </button>
              </form>

              <div className="pt-3 border-t border-[#EDE4D3]">
                <button
                  type="button"
                  onClick={handleDemoUser}
                  className="w-full h-11 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/45 border border-[#DDD3C2] text-[#263238] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles size={15} className="text-[#006D77]" />
                  Demo User Login
                  <span className="text-[11px] font-normal text-[#546E7A]">
                    (maya@aurastore.com)
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* ADMIN MODE */
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#E6F2F1] border border-[#83C5BE]/60 text-xs text-[#263238] space-y-1">
                <p className="font-bold text-[#006D77] flex items-center gap-1.5">
                  <ShieldCheck size={14} />
                  Demo Admin Credentials
                </p>
                <p>
                  Email: <code className="font-semibold text-[#006D77]">admin@store.com</code>
                </p>
                <p>
                  Password: <code className="font-semibold text-[#006D77]">admin123</code>
                </p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@store.com"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="admin123"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm text-[#263238] focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 mt-1 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <ShieldCheck size={16} />
                  Sign In to Admin Panel
                </button>
              </form>

              <div className="pt-3 border-t border-[#EDE4D3]">
                <button
                  type="button"
                  onClick={handleDemoAdmin}
                  className="w-full h-11 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/45 border border-[#DDD3C2] text-[#263238] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck size={15} className="text-[#006D77]" />
                  Quick Demo Admin Login
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
