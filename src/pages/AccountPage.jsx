import { useEffect, useState } from 'react'
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import { assetUrl, formatCurrency, formatDate, getInitials } from '../utils/format'

const statusBadge = (status) => {
  switch (status) {
    case 'Delivered':
      return 'bg-[#E6F2F1] text-[#006D77]'
    case 'Shipped':
      return 'bg-[#83C5BE]/35 text-[#00555E]'
    case 'Processing':
      return 'bg-[#FDF6E7] text-[#9A6B16]'
    case 'Cancelled':
      return 'bg-[#FDF2F0] text-[#A43E2D]'
    default:
      return 'bg-[#EDE4D3] text-[#263238]'
  }
}

export default function AccountPage() {
  const {
    currentUser,
    orders,
    wishlistProducts,
    updateUserProfile,
    setAuthModal,
    logout,
    switchMode,
    route,
    navigate,
  } = useStore()

  const initialTab = route.params.get('tab') || 'profile'
  const [tab, setTab] = useState(initialTab)
  const [expandedOrderId, setExpandedOrderId] = useState(null)

  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'United States',
  })

  useEffect(() => {
    const paramTab = route.params.get('tab')
    if (paramTab) setTab(paramTab)
  }, [route.params])

  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        street: currentUser.address?.street || '',
        city: currentUser.address?.city || '',
        state: currentUser.address?.state || '',
        zip: currentUser.address?.zip || '',
        country: currentUser.address?.country || 'United States',
      })
    }
  }, [currentUser])

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#EDE4D3] text-[#006D77] flex items-center justify-center mx-auto">
          <User size={28} />
        </div>
        <h1 className="font-display text-3xl text-[#263238]">Sign in to your account</h1>
        <p className="text-sm text-[#546E7A]">
          Manage your saved shipping address, track orders, and review your wishlist.
        </p>
        <button
          onClick={() => setAuthModal({ open: true, mode: 'login' })}
          className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
        >
          Sign In / Register
        </button>
      </div>
    )
  }

  const userOrders = orders.filter(
    (o) =>
      o.userId === currentUser.id ||
      o.customerEmail?.toLowerCase() === currentUser.email.toLowerCase()
  )

  const handleSaveProfile = (e) => {
    e.preventDefault()
    updateUserProfile(currentUser.id, {
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      address: {
        street: profile.street.trim(),
        city: profile.city.trim(),
        state: profile.state.trim(),
        zip: profile.zip.trim(),
        country: profile.country.trim(),
      },
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="bg-[#006D77] text-[#FFFDF9] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#83C5BE] text-[#263238] text-xl font-bold flex items-center justify-center shrink-0">
            {getInitials(currentUser.name)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl">{currentUser.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#00555E] text-[#83C5BE] text-[10px] font-bold uppercase tracking-wider">
                {currentUser.role}
              </span>
            </div>
            <p className="text-sm text-[#E6F2F1]/85">{currentUser.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentUser.role === 'admin' ? (
            <>
              <button
                onClick={() => navigate('/admin')}
                className="h-10 px-4 rounded-xl bg-[#83C5BE] hover:bg-[#FFFDF9] text-[#263238] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ShieldCheck size={15} />
                Admin Panel
              </button>
              <button
                onClick={() => switchMode('customer')}
                className="h-10 px-4 rounded-xl bg-[#00555E] hover:bg-[#83C5BE] hover:text-[#263238] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeftRight size={14} />
                User Mode
              </button>
            </>
          ) : (
            <button
              onClick={() => switchMode('admin')}
              className="h-10 px-4 rounded-xl bg-[#83C5BE] hover:bg-[#FFFDF9] text-[#263238] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeftRight size={14} />
              Switch to Admin Mode
            </button>
          )}
          <button
            onClick={logout}
            className="h-10 px-4 rounded-xl bg-[#00555E] hover:bg-[#263238] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-3 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-3 space-y-1">
          {[
            { id: 'profile', label: 'Profile & Address', icon: User },
            { id: 'orders', label: `Order History (${userOrders.length})`, icon: Package },
            { id: 'wishlist', label: `Saved Wishlist (${wishlistProducts.length})`, icon: Heart },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-[#006D77] text-[#FFFDF9]'
                  : 'text-[#263238] hover:bg-[#FFFDF9]/70'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </aside>

        <div className="lg:col-span-9">
          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <h2 className="font-display text-2xl text-[#263238]">Profile &amp; Saved Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={profile.street}
                    onChange={(e) => setProfile({ ...profile, street: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">City</label>
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#546E7A] mb-1">State</label>
                    <input
                      type="text"
                      value={profile.state}
                      onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#546E7A] mb-1">ZIP</label>
                    <input
                      type="text"
                      value={profile.zip}
                      onChange={(e) => setProfile({ ...profile, zip: e.target.value })}
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {userOrders.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-10 text-center">
                  <h3 className="font-display text-2xl text-[#263238]">No orders yet</h3>
                  <p className="text-sm text-[#546E7A] mt-1">
                    Once you place an order, you can track every detail here.
                  </p>
                  <button
                    onClick={() => navigate('/products')}
                    className="mt-5 h-10 px-5 rounded-xl bg-[#006D77] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                userOrders.map((order) => {
                  const open = expandedOrderId === order.id
                  return (
                    <div
                      key={order.id}
                      className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden"
                    >
                      <button
                        onClick={() => setExpandedOrderId(open ? null : order.id)}
                        className="w-full p-5 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F5EFE6]/60 transition-colors text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#263238]">{order.id}</p>
                          <p className="text-xs text-[#546E7A]">{formatDate(order.createdAt)}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(order.status)}`}
                        >
                          {order.status}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-[#006D77] tabular-nums">
                            {formatCurrency(order.total)}
                          </span>
                          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </button>

                      {open && (
                        <div className="px-5 pb-5 pt-2 border-t border-[#EDE4D3] space-y-3 bg-[#F5EFE6]/35">
                          {order.items.map((item) => (
                            <div
                              key={`${item.productId}-${item.variantName}`}
                              className="flex items-center gap-3"
                            >
                              <img
                                src={assetUrl(item.image)}
                                alt={item.name}
                                className="w-12 h-12 rounded-lg object-cover bg-[#EDE4D3]"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-[#263238] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#546E7A]">
                                  {item.variantName} × {item.quantity}
                                </p>
                              </div>
                              <span className="text-sm font-semibold tabular-nums">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-3 border-t border-[#DDD3C2] flex flex-wrap justify-between gap-2 text-xs text-[#546E7A]">
                            <span>{order.shippingMethod}</span>
                            <span>{order.paymentMethod}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-10 text-center">
                  <h3 className="font-display text-2xl text-[#263238]">Wishlist is empty</h3>
                  <button
                    onClick={() => navigate('/products')}
                    className="mt-4 h-10 px-5 rounded-xl bg-[#006D77] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
                  >
                    Explore Pieces
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
