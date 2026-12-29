import { useEffect, useRef, useState } from 'react'
import {
  Heart,
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Package,
  ShieldCheck,
  ChevronDown,
  ArrowLeftRight,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency, getInitials } from '../utils/format'

export default function Navbar() {
  const {
    products,
    brands,
    route,
    navigate,
    cartCount,
    cartTotalAfterDiscount,
    wishlist,
    currentUser,
    setCartOpen,
    setWishlistOpen,
    setAuthModal,
    logout,
    switchMode,
  } = useStore()

  const [searchQuery, setSearchQuery] = useState(route.params.get('q') || '')
  const [searchFocused, setSearchFocused] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)

  const searchRef = useRef(null)
  const accountRef = useRef(null)

  useEffect(() => {
    setSearchQuery(route.params.get('q') || '')
  }, [route])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false)
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const trimmed = searchQuery.trim().toLowerCase()
  const searchSuggestions = trimmed
    ? products
        .filter((p) => {
          const brandName = brands.find((b) => b.id === p.brandId)?.name || ''
          return (
            p.name.toLowerCase().includes(trimmed) ||
            p.shortDescription.toLowerCase().includes(trimmed) ||
            (p.keywords || '').toLowerCase().includes(trimmed) ||
            brandName.toLowerCase().includes(trimmed)
          )
        })
        .slice(0, 5)
    : []

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setSearchFocused(false)
    setMobileMenuOpen(false)
    const q = searchQuery.trim()
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  const navLinkClass = (active) =>
    `text-sm font-medium transition-colors whitespace-nowrap px-1 py-1 relative ${
      active
        ? 'text-[#FFFDF9] after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#83C5BE] after:rounded-full'
        : 'text-[#E6F2F1]/85 hover:text-[#83C5BE]'
    }`

  return (
    <header className="sticky top-0 z-50 bg-[#006D77] text-[#FFFDF9] shadow-md border-b border-[#00555E]">
      {/* Subtle announcement bar */}
      <div className="bg-[#00555E] text-[#E6F2F1] text-[11px] sm:text-xs py-1.5 px-4 text-center tracking-wide">
        Complimentary shipping on orders over <span className="font-semibold text-[#FFFDF9]">₹500</span>
        <span className="mx-2 text-[#83C5BE]">•</span>
        Save 10% with code <span className="font-semibold text-[#83C5BE]">WELCOME10</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16 lg:h-[68px]">
          {/* Left: Mobile toggle + Logo + Nav Links */}
          <div className="flex items-center gap-3 lg:gap-7 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#FFFDF9] hover:bg-[#00555E] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false)
                navigate('/')
              }}
              className="flex items-center gap-2.5 group cursor-pointer"
            >
              <span className="w-9 h-9 rounded-xl bg-[#FFFDF9] text-[#006D77] flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.1">
                  <path d="M12 3L4.5 19.5h3.2L12 9.2l4.3 10.3h3.2L12 3z" strokeLinejoin="round" />
                  <circle cx="12" cy="17.2" r="1.7" fill="#83C5BE" stroke="none" />
                </svg>
              </span>
              <span className="font-display text-xl sm:text-[22px] tracking-tight text-[#FFFDF9] leading-none">
                Aura <span className="text-[#83C5BE] font-normal">Store</span>
              </span>
            </button>

            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
              <button onClick={() => navigate('/')} className={`${navLinkClass(route.path === '/')} cursor-pointer`}>
                Home
              </button>
              <button
                onClick={() => navigate('/products')}
                className={`${navLinkClass(route.path === '/products' || route.path.startsWith('/product/'))} cursor-pointer`}
              >
                Products
              </button>
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => navigate('/admin')}
                  className={`${navLinkClass(route.path === '/admin')} cursor-pointer inline-flex items-center gap-1.5`}
                >
                  <ShieldCheck size={14} className="text-[#83C5BE]" />
                  Admin Panel
                </button>
              )}
            </nav>
          </div>

          {/* Center: Search Bar (desktop/tablet) */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-md mx-2 relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#546E7A] pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchFocused(true)
                }}
                placeholder="Search ceramics, lighting, totes..."
                aria-label="Search products"
                className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FFFDF9] text-[#263238] placeholder-[#78909C] text-sm border border-transparent focus:border-[#83C5BE] focus:outline-none focus:ring-2 focus:ring-[#83C5BE]/50 transition-all shadow-inner"
              />
            </form>

            {/* Instant Search Dropdown */}
            {searchFocused && trimmed.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-[#FFFDF9] text-[#263238] rounded-2xl shadow-xl border border-[#DDD3C2] overflow-hidden z-50">
                {searchSuggestions.length > 0 ? (
                  <div className="py-1.5">
                    {searchSuggestions.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false)
                          navigate(`/product/${product.slug}`)
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-2 hover:bg-[#F5EFE6] transition-colors text-left cursor-pointer"
                      >
                        <img
                          src={assetUrl(product.image)}
                          alt={product.name}
                          className="w-11 h-11 rounded-lg object-cover bg-[#EDE4D3] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#263238] truncate">{product.name}</p>
                          <p className="text-xs text-[#546E7A] truncate">
                            {brands.find((b) => b.id === product.brandId)?.name}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#006D77] shrink-0">
                          {formatCurrency(product.price)}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full px-4 py-2 text-xs font-semibold text-[#006D77] bg-[#F5EFE6] hover:bg-[#EDE4D3] transition-colors text-center border-t border-[#EDE4D3] cursor-pointer"
                    >
                      View all results for &ldquo;{searchQuery.trim()}&rdquo;
                    </button>
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center text-sm text-[#546E7A]">
                    No products matched &ldquo;{searchQuery.trim()}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Wishlist, Cart (with count & total), Account/Login */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              onClick={() => setWishlistOpen(true)}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-[#00555E] transition-colors cursor-pointer"
              aria-label={`Wishlist (${wishlist.length} items)`}
              title="Wishlist"
            >
              <Heart size={20} strokeWidth={1.85} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#83C5BE] text-[#263238] text-[10px] font-bold flex items-center justify-center leading-none shadow-sm">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 h-10 px-3 rounded-full bg-[#00555E] hover:bg-[#83C5BE] hover:text-[#263238] transition-colors cursor-pointer group"
              aria-label={`Cart (${cartCount} items, ${formatCurrency(cartTotalAfterDiscount)})`}
            >
              <span className="relative">
                <ShoppingBag size={19} strokeWidth={1.85} />
                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#83C5BE] group-hover:bg-[#006D77] group-hover:text-[#FFFDF9] text-[#263238] text-[10px] font-bold flex items-center justify-center leading-none transition-colors">
                  {cartCount}
                </span>
              </span>
              <span className="hidden sm:inline text-xs font-semibold tracking-tight tabular-nums">
                {formatCurrency(cartTotalAfterDiscount)}
              </span>
            </button>

            {/* Login / Account + Mode Switcher */}
            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() =>
                    switchMode(currentUser.role === 'admin' ? 'customer' : 'admin')
                  }
                  title={
                    currentUser.role === 'admin'
                      ? 'Switch to User Mode'
                      : 'Switch to Admin Mode'
                  }
                  className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#83C5BE]/20 hover:bg-[#83C5BE] text-[#FFFDF9] hover:text-[#263238] border border-[#83C5BE]/45 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeftRight size={13} />
                  {currentUser.role === 'admin' ? 'User Mode' : 'Admin Mode'}
                </button>

                <div ref={accountRef} className="relative">
                  <button
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-2 h-10 pl-1.5 pr-2.5 rounded-full border border-[#83C5BE]/50 hover:border-[#83C5BE] hover:bg-[#00555E] transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#83C5BE] text-[#263238] text-xs font-bold flex items-center justify-center">
                      {getInitials(currentUser.name)}
                    </span>
                    <span className="hidden xl:inline text-sm font-medium max-w-[100px] truncate">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <ChevronDown size={14} className="hidden sm:inline opacity-80" />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-[#FFFDF9] text-[#263238] rounded-2xl shadow-xl border border-[#DDD3C2] overflow-hidden z-50 animate-fade-in-up">
                      <div className="px-4 py-3 bg-[#EDE4D3]/60 border-b border-[#DDD3C2]">
                        <p className="text-sm font-semibold truncate">{currentUser.name}</p>
                        <p className="text-xs text-[#546E7A] truncate">{currentUser.email}</p>
                        <span
                          className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                            currentUser.role === 'admin'
                              ? 'bg-[#006D77] text-[#FFFDF9]'
                              : 'bg-[#83C5BE]/40 text-[#00555E]'
                          }`}
                        >
                          {currentUser.role === 'admin' ? 'Admin Mode' : 'User Mode'}
                        </span>
                      </div>
                      <div className="py-1.5">
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false)
                            navigate('/account')
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-[#F5EFE6] transition-colors text-left cursor-pointer"
                        >
                          <User size={16} className="text-[#006D77]" />
                          My Account
                        </button>
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false)
                            navigate('/account?tab=orders')
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-[#F5EFE6] transition-colors text-left cursor-pointer"
                        >
                          <Package size={16} className="text-[#006D77]" />
                          Order History
                        </button>
                        {currentUser.role === 'admin' && (
                          <button
                            onClick={() => {
                              setAccountMenuOpen(false)
                              navigate('/admin')
                            }}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-[#E6F2F1] text-[#006D77] font-medium transition-colors text-left cursor-pointer"
                          >
                            <ShieldCheck size={16} />
                            Admin Panel
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false)
                            switchMode(currentUser.role === 'admin' ? 'customer' : 'admin')
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-[#E6F2F1] text-[#006D77] font-medium transition-colors text-left cursor-pointer"
                        >
                          <ArrowLeftRight size={16} />
                          {currentUser.role === 'admin'
                            ? 'Switch to User Mode'
                            : 'Switch to Admin Mode'}
                        </button>
                        <div className="my-1 border-t border-[#EDE4D3]" />
                        <button
                          onClick={() => {
                            setAccountMenuOpen(false)
                            logout()
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#B24B3B] hover:bg-[#FDF2F0] transition-colors text-left cursor-pointer"
                        >
                          <LogOut size={16} />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAuthModal({ open: true, mode: 'user' })}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-[#FFFDF9] text-[#006D77] hover:bg-[#83C5BE] hover:text-[#263238] text-sm font-semibold transition-colors shadow-sm cursor-pointer"
              >
                <User size={16} />
                <span className="hidden sm:inline">Login</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#00555E] border-t border-[#83C5BE]/20 px-4 pt-3 pb-5 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative md:hidden">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#546E7A] pointer-events-none"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FFFDF9] text-[#263238] placeholder-[#78909C] text-sm focus:outline-none focus:ring-2 focus:ring-[#83C5BE]"
            />
          </form>

          <div className="flex flex-col gap-1">
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                navigate('/')
              }}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                route.path === '/' ? 'bg-[#006D77] text-[#FFFDF9]' : 'text-[#E6F2F1] hover:bg-[#006D77]/60'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                navigate('/products')
              }}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                route.path === '/products'
                  ? 'bg-[#006D77] text-[#FFFDF9]'
                  : 'text-[#E6F2F1] hover:bg-[#006D77]/60'
              }`}
            >
              Products
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false)
                setWishlistOpen(true)
              }}
              className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#E6F2F1] hover:bg-[#006D77]/60 flex items-center justify-between cursor-pointer"
            >
              <span>Wishlist</span>
              <span className="px-2 py-0.5 rounded-full bg-[#83C5BE] text-[#263238] text-xs font-bold">
                {wishlist.length}
              </span>
            </button>
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/admin')
                }}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#83C5BE] hover:bg-[#006D77]/60 flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck size={16} />
                Admin Panel
              </button>
            )}
            {currentUser && (
              <div className="pt-2 mt-1 border-t border-[#83C5BE]/20 flex gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    switchMode(currentUser.role === 'admin' ? 'customer' : 'admin')
                  }}
                  className="flex-1 h-10 rounded-xl bg-[#83C5BE] text-[#263238] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeftRight size={14} />
                  {currentUser.role === 'admin' ? 'User Mode' : 'Admin Mode'}
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    logout()
                  }}
                  className="h-10 px-4 rounded-xl bg-[#006D77] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
