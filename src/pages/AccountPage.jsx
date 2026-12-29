import { useEffect, useState } from 'react'
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  Heart,
  LogOut,
  MapPin,
  Package,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency, formatDate, getInitials } from '../utils/format'

const statusBadge = (status) => {
  switch (status) {
    case 'Delivered':
      return 'bg-[#E6F2F1] text-[#006D77]'
    case 'Shipped':
      return 'bg-[#83C5BE]/35 text-[#00555E]'
    case 'Confirmed':
      return 'bg-[#D8EFEA] text-[#00555E]'
    case 'Processing':
      return 'bg-[#FDF6E7] text-[#9A6B16]'
    case 'Pending':
      return 'bg-[#FFF3CD] text-[#856404]'
    case 'Cancelled':
      return 'bg-[#FDF2F0] text-[#A43E2D]'
    default:
      return 'bg-[#EDE4D3] text-[#263238]'
  }
}

function formatAddress(addr) {
  if (!addr) return 'No address provided'
  const parts = [
    addr.street,
    addr.city,
    addr.state,
    addr.pincode || addr.zip,
    addr.country,
  ].filter(Boolean)
  return parts.length ? parts.join(', ') : 'No address provided'
}

export default function AccountPage() {
  const {
    currentUser,
    users,
    orders,
    wishlistProducts,
    updateUserProfile,
    updateOrderStatus,
    moveWishlistToCart,
    toggleWishlist,
    setAuthModal,
    logout,
    switchMode,
    route,
    navigate,
    addToast,
  } = useStore()

  const initialTab = route.params.get('tab') || 'profile'
  const [tab, setTab] = useState(initialTab)
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'India',
  })

  useEffect(() => {
    const paramTab = route.params.get('tab')
    if (paramTab) setTab(paramTab)
  }, [route.params])

  useEffect(() => {
    if (currentUser) {
      setProfile({
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        street: currentUser.address?.street || '',
        city: currentUser.address?.city || '',
        state: currentUser.address?.state || '',
        zip: currentUser.address?.zip || '',
        country: currentUser.address?.country || 'India',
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
    const normalizedEmail = profile.email.trim().toLowerCase()
    const emailTaken = users.some(
      (u) => u.id !== currentUser.id && u.email.toLowerCase() === normalizedEmail
    )
    if (emailTaken) {
      addToast('Another account is already using that email address.', 'error')
      return
    }
    updateUserProfile(currentUser.id, {
      name: profile.name.trim(),
      email: normalizedEmail,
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

  const handleConfirmPayment = (orderId) => {
    updateOrderStatus(orderId, 'Confirmed')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Account Header Banner */}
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
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-3 space-y-1 lg:sticky lg:top-28">
          <p className="px-3.5 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#546E7A]">
            Account Dashboard
          </p>
          {[
            { id: 'orders', label: `My Orders (${userOrders.length})`, icon: Package },
            { id: 'wishlist', label: `My Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'profile', label: 'Saved Address & Account', icon: User },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-left ${
                tab === id
                  ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                  : 'text-[#263238] hover:bg-[#FFFDF9]/70'
              }`}
            >
              <Icon size={16} className="shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-9">
          {/* MY ORDERS TAB */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl text-[#263238]">My Orders</h2>
                  <p className="text-xs text-[#546E7A]">
                    Track your orders, confirm pending payments, or view printable invoices.
                  </p>
                </div>
              </div>

              {userOrders.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-10 text-center">
                  <h3 className="font-display text-2xl text-[#263238]">No orders yet</h3>
                  <p className="text-sm text-[#546E7A] mt-1">
                    Once you place an order, you can track every detail and invoice here.
                  </p>
                  <button
                    onClick={() => navigate('/products')}
                    className="mt-5 h-10 px-5 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                userOrders.map((order) => {
                  const open = expandedOrderId === order.id
                  const invNum =
                    order.invoiceNumber || `INV-${order.id.replace(/^ORD-/, '')}`
                  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0)

                  return (
                    <div
                      key={order.id}
                      className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden shadow-xs"
                    >
                      {/* Order Summary Card Header */}
                      <div className="p-5 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#263238] font-mono">
                                {order.id}
                              </span>
                              <span className="text-xs text-[#546E7A] font-mono">
                                • {invNum}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-[#546E7A]">
                              Placed on {formatDate(order.createdAt)} • {totalQty}{' '}
                              {totalQty === 1 ? 'item' : 'items'}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-[#546E7A]">Total Amount</p>
                            <p className="text-lg font-bold text-[#006D77] tabular-nums">
                              {formatCurrency(order.total)}
                            </p>
                          </div>
                        </div>

                        {/* Quick Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F5EFE6]/70 border border-[#EDE4D3] text-xs">
                          <div className="flex items-start gap-2">
                            <MapPin size={14} className="text-[#006D77] shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-[#263238]">Delivery Address</p>
                              <p className="text-[#546E7A]">{formatAddress(order.shippingAddress)}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <CreditCard size={14} className="text-[#006D77] shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-[#263238]">Payment &amp; Delivery</p>
                              <p className="text-[#546E7A]">
                                {order.paymentMethod} • {order.shippingMethod}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {order.status === 'Pending' && (
                              <button
                                type="button"
                                onClick={() => handleConfirmPayment(order.id)}
                                className="h-9 px-3.5 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <CheckCircle2 size={14} />
                                Confirm Payment
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(order)}
                              className="h-9 px-3.5 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/45 text-[#263238] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <FileText size={14} />
                              View Invoice
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setExpandedOrderId(open ? null : order.id)}
                            className="h-9 px-3 rounded-xl text-xs font-semibold text-[#006D77] hover:bg-[#E6F2F1] inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            {open ? 'Hide Items' : 'View Items'}
                            {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        </div>
                      </div>

                      {/* Expanded Line Items */}
                      {open && (
                        <div className="px-5 pb-5 pt-3 border-t border-[#EDE4D3] space-y-3 bg-[#F5EFE6]/40">
                          {order.items.map((item) => (
                            <div
                              key={`${item.productId}-${item.variantName}`}
                              className="flex items-center gap-3"
                            >
                              <img
                                src={assetUrl(item.image)}
                                alt={item.name}
                                className="w-12 h-12 rounded-lg object-cover bg-[#EDE4D3] border border-[#DDD3C2]"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-[#263238] truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[#546E7A]">
                                  {item.variantName} × {item.quantity} ({formatCurrency(item.price)} each)
                                </p>
                              </div>
                              <span className="text-sm font-semibold text-[#263238] tabular-nums">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* MY WISHLIST TAB */}
          {tab === 'wishlist' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-2xl text-[#263238]">My Wishlist</h2>
                <p className="text-xs text-[#546E7A]">
                  Pieces you&apos;ve saved for later. Move them straight to your cart anytime.
                </p>
              </div>

              {wishlistProducts.length === 0 ? (
                <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-10 text-center">
                  <h3 className="font-display text-2xl text-[#263238]">Wishlist is empty</h3>
                  <p className="text-sm text-[#546E7A] mt-1">
                    Save your favorite Aura Store pieces while browsing.
                  </p>
                  <button
                    onClick={() => navigate('/products')}
                    className="mt-4 h-10 px-5 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Explore Pieces
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {wishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden flex flex-col"
                    >
                      <div
                        onClick={() => navigate(`/product/${product.slug}`)}
                        className="relative aspect-[4/3] bg-[#EDE4D3] overflow-hidden cursor-pointer group"
                      >
                        <img
                          src={assetUrl(product.image)}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {product.stock <= 0 && (
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#263238]/85 text-[#FFFDF9] text-[10px] font-bold uppercase">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3
                            onClick={() => navigate(`/product/${product.slug}`)}
                            className="text-sm font-semibold text-[#263238] hover:text-[#006D77] cursor-pointer line-clamp-1"
                          >
                            {product.name}
                          </h3>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-base font-bold text-[#006D77] tabular-nums">
                              {formatCurrency(product.price)}
                            </span>
                            {product.compareAtPrice && product.compareAtPrice > product.price && (
                              <span className="text-xs text-[#78909C] line-through tabular-nums">
                                {formatCurrency(product.compareAtPrice)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-[#EDE4D3]">
                          <button
                            type="button"
                            disabled={product.stock <= 0}
                            onClick={() => moveWishlistToCart(product.id)}
                            className="flex-1 h-9 px-3 rounded-xl bg-[#006D77] hover:bg-[#00555E] disabled:opacity-50 text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <ShoppingBag size={13} />
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            className="h-9 px-3 rounded-xl bg-[#EDE4D3] hover:bg-[#FDF2F0] text-[#546E7A] hover:text-[#B24B3B] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            aria-label={`Remove ${product.name} from wishlist`}
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SAVED ADDRESS & EDIT ACCOUNT TAB */}
          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div>
                <h2 className="font-display text-2xl text-[#263238]">
                  Saved Address &amp; Edit Account
                </h2>
                <p className="text-xs text-[#546E7A] mt-0.5">
                  Your saved delivery details automatically pre-fill during checkout.
                </p>
              </div>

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
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Country</label>
                  <input
                    type="text"
                    value={profile.country}
                    onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                    placeholder="India"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Default Street Address
                  </label>
                  <input
                    type="text"
                    value={profile.street}
                    onChange={(e) => setProfile({ ...profile, street: e.target.value })}
                    placeholder="Flat 402, Palm Grove Residency, Indiranagar"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">City</label>
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    placeholder="Bengaluru"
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
                      placeholder="KA"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                      Pincode / ZIP
                    </label>
                    <input
                      type="text"
                      value={profile.zip}
                      onChange={(e) => setProfile({ ...profile, zip: e.target.value })}
                      placeholder="560038"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
                >
                  Save Account &amp; Address
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* View Invoice Modal */}
      {invoiceOrder && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#263238]/55 backdrop-blur-[2px]"
          onClick={() => setInvoiceOrder(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FFFDF9] border border-[#DDD3C2] rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Order Invoice"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DDD3C2]">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
                  Aura Store • Tax Invoice
                </p>
                <h3 className="font-display text-2xl text-[#263238] mt-0.5">
                  {invoiceOrder.invoiceNumber || `INV-${invoiceOrder.id.replace(/^ORD-/, '')}`}
                </h3>
                <p className="text-xs text-[#546E7A] mt-0.5">
                  Order #{invoiceOrder.id} • {formatDate(invoiceOrder.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge(
                    invoiceOrder.status
                  )}`}
                >
                  {invoiceOrder.status}
                </span>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="p-1.5 rounded-full hover:bg-[#EDE4D3] text-[#546E7A] cursor-pointer"
                  aria-label="Close invoice"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Billed To & Payment Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F5EFE6]/70 border border-[#DDD3C2] rounded-2xl p-4">
              <div className="space-y-1">
                <p className="font-bold uppercase tracking-wider text-[#006D77]">Billed &amp; Shipped To</p>
                <p className="text-sm font-semibold text-[#263238]">{invoiceOrder.customerName}</p>
                <p className="text-[#546E7A]">{invoiceOrder.customerEmail}</p>
                {invoiceOrder.customerPhone && (
                  <p className="text-[#546E7A]">{invoiceOrder.customerPhone}</p>
                )}
                <p className="text-[#546E7A]">{formatAddress(invoiceOrder.shippingAddress)}</p>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#006D77]">Payment Method</p>
                  <p className="text-sm font-semibold text-[#263238] mt-0.5">
                    {invoiceOrder.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#006D77]">Delivery Speed</p>
                  <p className="text-sm font-semibold text-[#263238] mt-0.5">
                    {invoiceOrder.shippingMethod}
                  </p>
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="border border-[#DDD3C2] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EDE4D3]/70 text-xs font-bold uppercase tracking-wider text-[#546E7A]">
                  <tr>
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Price</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D3]">
                  {invoiceOrder.items.map((item) => (
                    <tr key={`${item.productId}-${item.variantName}`}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#263238]">{item.name}</p>
                        <p className="text-xs text-[#546E7A]">{item.variantName}</p>
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums">{item.quantity}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatCurrency(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="bg-[#EDE4D3]/50 border border-[#DDD3C2] rounded-2xl p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-[#546E7A]">
                <span>Subtotal</span>
                <span className="font-medium text-[#263238] tabular-nums">
                  {formatCurrency(invoiceOrder.subtotal)}
                </span>
              </div>
              {(invoiceOrder.totalDiscountSaved > 0 || invoiceOrder.discount > 0) && (
                <div className="flex justify-between text-[#006D77]">
                  <span>Discount Saved</span>
                  <span className="font-semibold tabular-nums">
                    -{formatCurrency(invoiceOrder.totalDiscountSaved || invoiceOrder.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#546E7A]">
                <span>Delivery Fee</span>
                <span className="font-medium text-[#263238] tabular-nums">
                  {invoiceOrder.shippingCost === 0
                    ? 'Free'
                    : formatCurrency(invoiceOrder.shippingCost)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#DDD3C2] flex justify-between text-base font-bold text-[#006D77]">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatCurrency(invoiceOrder.total)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-10 px-5 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Printer size={15} />
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="h-10 px-5 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/40 text-[#263238] text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
