import { useState } from 'react'
import { ArrowRight, Mail, MapPin } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function Footer() {
  const { categories, navigate, subscribeNewsletter, setAuthModal, currentUser } = useStore()
  const [email, setEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (subscribeNewsletter(email)) {
      setEmail('')
    }
  }

  return (
    <footer className="bg-[#EDE4D3] border-t border-[#DDD3C2] text-[#263238] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#006D77] text-[#FFFDF9] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <path d="M12 3L4.5 19.5h3.2L12 9.2l4.3 10.3h3.2L12 3z" strokeLinejoin="round" />
                  <circle cx="12" cy="17.2" r="1.7" fill="#83C5BE" stroke="none" />
                </svg>
              </span>
              <span className="font-display text-2xl tracking-tight text-[#263238]">
                Aura <span className="text-[#006D77]">Store</span>
              </span>
            </button>
            <p className="text-sm text-[#546E7A] leading-relaxed max-w-sm">
              Thoughtful objects for serene everyday living. Curated ceramics, organic textiles,
              warm lighting, and timeless leather carry built to age with grace.
            </p>
            <div className="flex flex-col gap-1.5 text-xs text-[#546E7A]">
              <span className="inline-flex items-center gap-2">
                <MapPin size={14} className="text-[#006D77]" />
                San Francisco • Copenhagen • Kyoto
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail size={14} className="text-[#006D77]" />
                hello@aurastore.com
              </span>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#006D77] mb-4">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => navigate('/products')}
                  className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  All Products
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => navigate(`/products?category=${cat.slug}`)}
                    className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#006D77] mb-4">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() =>
                    currentUser ? navigate('/account') : setAuthModal({ open: true, mode: 'login' })
                  }
                  className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  {currentUser ? 'My Profile' : 'Sign In / Register'}
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    currentUser
                      ? navigate('/account?tab=orders')
                      : setAuthModal({ open: true, mode: 'login' })
                  }
                  className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  Order History
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate('/checkout')}
                  className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  Checkout
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    currentUser?.role === 'admin'
                      ? navigate('/admin')
                      : setAuthModal({ open: true, mode: 'admin' })
                  }
                  className="text-[#546E7A] hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  Admin Panel
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#006D77] mb-4">
              The Aura Journal
            </h3>
            <p className="text-sm text-[#546E7A] leading-relaxed mb-4">
              Receive quiet seasonal launches, care guides, and <strong className="text-[#263238]">10% off</strong> your first order.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 min-w-0 h-11 px-4 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm text-[#263238] placeholder-[#78909C] focus:outline-none focus:border-[#006D77]"
              />
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                Join
                <ArrowRight size={15} />
              </button>
            </form>
            <p className="text-[11px] text-[#78909C] mt-2.5">
              Demo store: all accounts, cart items, orders &amp; edits persist locally in <code className="text-[#006D77]">localStorage</code>.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DDD3C2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#546E7A]">
          <p>© {new Date().getFullYear()} Aura Store. Crafted for modern living.</p>
          <div className="flex items-center gap-4">
            <span>Free shipping $100+</span>
            <span>•</span>
            <span>30-day calm returns</span>
            <span>•</span>
            <span>2-year craft warranty</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
