import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../data/seedData'
import { loadInitialState, seedLocalStorageIfNeeded, writeStorage } from '../data/storage'
import { generateId, slugify } from '../utils/format'

const StoreContext = createContext(null)

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [pathPart, queryPart] = raw.split('?')
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`
  const params = new URLSearchParams(queryPart || '')
  return { path, params, full: raw }
}

const COUPONS_STORAGE_KEY = 'aura_store_coupons_v1'

const DEFAULT_COUPONS = [
  { id: 'coup-1', code: 'WELCOME10', discountPercent: 10, active: true, description: '10% off welcome offer' },
  { id: 'coup-2', code: 'AURA10', discountPercent: 10, active: true, description: '10% off Aura journal' },
  { id: 'coup-3', code: 'WELCOME15', discountPercent: 15, active: true, description: '15% off seasonal welcome' },
]

function loadInitialCoupons() {
  try {
    const raw = window.localStorage.getItem(COUPONS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore storage read errors
  }
  return DEFAULT_COUPONS
}

export function StoreProvider({ children }) {
  const [initial] = useState(() => loadInitialState())

  const [products, setProducts] = useState(initial.products)
  const [categories, setCategories] = useState(initial.categories)
  const [brands, setBrands] = useState(initial.brands)
  const [users, setUsers] = useState(initial.users)
  const [session, setSession] = useState(initial.session)
  const [cart, setCart] = useState(initial.cart)
  const [wishlist, setWishlist] = useState(initial.wishlist)
  const [orders, setOrders] = useState(initial.orders)
  const [newsletter, setNewsletter] = useState(initial.newsletter)
  const [coupons, setCoupons] = useState(() => loadInitialCoupons())

  const [route, setRoute] = useState(() => parseHash())
  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' })
  const [quickViewProductId, setQuickViewProductId] = useState(null)
  const [toasts, setToasts] = useState([])
  const [promoCode, setPromoCode] = useState('')

  // Persist slices to localStorage
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products])
  useEffect(() => writeStorage(STORAGE_KEYS.categories, categories), [categories])
  useEffect(() => writeStorage(STORAGE_KEYS.brands, brands), [brands])
  useEffect(() => writeStorage(STORAGE_KEYS.users, users), [users])
  useEffect(() => writeStorage(STORAGE_KEYS.session, session), [session])
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart])
  useEffect(() => writeStorage(STORAGE_KEYS.wishlist, wishlist), [wishlist])
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders])
  useEffect(() => writeStorage(STORAGE_KEYS.newsletter, newsletter), [newsletter])
  useEffect(() => writeStorage(COUPONS_STORAGE_KEY, coupons), [coupons])

  // Hash routing listener
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = useCallback((to) => {
    const clean = to.startsWith('#') ? to.slice(1) : to
    const normalized = clean.startsWith('/') ? clean : `/${clean}`
    if (window.location.hash === `#${normalized}`) {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.location.hash = normalized
    }
  }, [])

  const addToast = useCallback((message, type = 'success') => {
    const id = generateId('toast')
    setToasts((prev) => [...prev.slice(-3), { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const currentUser = useMemo(() => {
    if (!session?.userId) return null
    return users.find((u) => u.id === session.userId) || null
  }, [session, users])

  // Enriched cart lines
  const cartItems = useMemo(() => {
    return cart
      .map((line) => {
        const product = products.find((p) => p.id === line.productId)
        if (!product) return null
        return {
          ...line,
          product,
          lineTotal: product.price * line.quantity,
        }
      })
      .filter(Boolean)
  }, [cart, products])

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  )

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartItems]
  )

  const markdownSavings = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const orig = item.product.compareAtPrice
        if (orig && orig > item.product.price) {
          return sum + (orig - item.product.price) * item.quantity
        }
        return sum
      }, 0),
    [cartItems]
  )

  const activeCoupon = useMemo(() => {
    const code = promoCode.trim().toUpperCase()
    if (!code) return null
    return coupons.find((c) => c.code.toUpperCase() === code && c.active) || null
  }, [promoCode, coupons])

  const discountAmount = useMemo(() => {
    if (!activeCoupon) return 0
    return cartSubtotal * (Number(activeCoupon.discountPercent) / 100)
  }, [activeCoupon, cartSubtotal])

  const totalDiscountSaved = markdownSavings + discountAmount
  const cartTotalAfterDiscount = Math.max(0, cartSubtotal - discountAmount)

  const wishlistProducts = useMemo(() => {
    return wishlist
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean)
  }, [wishlist, products])

  const quickViewProduct = useMemo(
    () => products.find((p) => p.id === quickViewProductId) || null,
    [products, quickViewProductId]
  )

  // Cart actions
  const addToCart = useCallback(
    (productId, quantity = 1, variantName = null) => {
      const product = products.find((p) => p.id === productId)
      if (!product) return
      if (product.stock <= 0) {
        addToast(`${product.name} is currently out of stock.`, 'error')
        return
      }
      const chosenVariant = variantName || product.variants?.[0]?.name || 'Standard'
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === productId && item.variantName === chosenVariant
        )
        if (idx >= 0) {
          const next = [...prev]
          const newQty = Math.min(product.stock, next[idx].quantity + quantity)
          next[idx] = { ...next[idx], quantity: newQty }
          return next
        }
        return [
          ...prev,
          { productId, variantName: chosenVariant, quantity: Math.min(product.stock, quantity) },
        ]
      })
      addToast(`Added ${product.name} to your cart`)
    },
    [products, addToast]
  )

  const updateCartQty = useCallback(
    (productId, variantName, quantity) => {
      const product = products.find((p) => p.id === productId)
      if (!product) return
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((i) => !(i.productId === productId && i.variantName === variantName))
        )
        return
      }
      const clamped = Math.min(product.stock, quantity)
      setCart((prev) =>
        prev.map((i) =>
          i.productId === productId && i.variantName === variantName
            ? { ...i, quantity: clamped }
            : i
        )
      )
    },
    [products]
  )

  const removeFromCart = useCallback(
    (productId, variantName) => {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variantName === variantName))
      )
      addToast('Item removed from cart', 'info')
    },
    [addToast]
  )

  const clearCart = useCallback(() => {
    setCart([])
    setPromoCode('')
  }, [])

  // Wishlist actions
  const toggleWishlist = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId)
      if (!product) return
      setWishlist((prev) => {
        const exists = prev.includes(productId)
        if (exists) {
          addToast(`Removed ${product.name} from wishlist`, 'info')
          return prev.filter((id) => id !== productId)
        }
        addToast(`Saved ${product.name} to wishlist`)
        return [productId, ...prev]
      })
    },
    [products, addToast]
  )

  const isWishlisted = useCallback((productId) => wishlist.includes(productId), [wishlist])

  const moveWishlistToCart = useCallback(
    (productId) => {
      addToCart(productId, 1)
      setWishlist((prev) => prev.filter((id) => id !== productId))
    },
    [addToCart]
  )

  const moveCartItemToWishlist = useCallback(
    (productId, variantName) => {
      const product = products.find((p) => p.id === productId)
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variantName === variantName))
      )
      setWishlist((prev) => (prev.includes(productId) ? prev : [productId, ...prev]))
      addToast(`Moved ${product?.name || 'item'} to wishlist`)
    },
    [products, addToast]
  )

  // Auth actions
  const login = useCallback(
    (email, password, options = {}) => {
      const normalized = email.trim().toLowerCase()
      const user = users.find((u) => {
        const uEmail = u.email.toLowerCase()
        if (uEmail === normalized) return true
        // Support both admin@store.com and legacy admin@aurastore.com demo admin emails
        if (
          u.role === 'admin' &&
          (normalized === 'admin@store.com' || normalized === 'admin@aurastore.com') &&
          (uEmail === 'admin@store.com' || uEmail === 'admin@aurastore.com')
        ) {
          return true
        }
        return false
      })
      if (!user || user.password !== password) {
        return { ok: false, error: 'Invalid email or password.' }
      }
      if (options.requireAdmin && user.role !== 'admin') {
        return {
          ok: false,
          error: 'This account is a Customer account. Switch to User Mode or sign in with admin@store.com.',
        }
      }
      setSession({ userId: user.id, loggedInAt: new Date().toISOString() })
      setAuthModal({ open: false, mode: 'user' })
      addToast(
        user.role === 'admin'
          ? `Admin Mode active — welcome, ${user.name.split(' ')[0]}!`
          : `Welcome back, ${user.name.split(' ')[0]}!`
      )
      if (user.role === 'admin' && options.redirect !== false) {
        navigate('/admin')
      }
      return { ok: true, user }
    },
    [users, addToast, navigate]
  )

  const register = useCallback(
    ({ name, email, password, phone = '', deliveryAddress = '' }) => {
      const normalized = email.trim().toLowerCase()
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const newUser = {
        id: generateId('user'),
        name: name.trim(),
        email: normalized,
        password,
        role: 'customer',
        phone: phone.trim(),
        address: {
          street: deliveryAddress.trim(),
          city: '',
          state: '',
          zip: '',
          country: 'United States',
        },
        createdAt: new Date().toISOString(),
      }
      setUsers((prev) => [...prev, newUser])
      setSession({ userId: newUser.id, loggedInAt: new Date().toISOString() })
      setAuthModal({ open: false, mode: 'user' })
      addToast(`Account created — welcome, ${newUser.name.split(' ')[0]}!`)
      return { ok: true, user: newUser }
    },
    [users, addToast]
  )

  const switchMode = useCallback(
    (targetRole) => {
      if (targetRole === 'admin') {
        const adminUser =
          users.find((u) => u.role === 'admin') || null
        if (adminUser) {
          setSession({ userId: adminUser.id, loggedInAt: new Date().toISOString() })
          addToast('Switched to Admin Mode')
          navigate('/admin')
        } else {
          setAuthModal({ open: true, mode: 'admin' })
        }
      } else {
        const demoCustomer =
          users.find((u) => u.role === 'customer' && u.email === 'maya@aurastore.com') ||
          users.find((u) => u.role === 'customer') ||
          null
        if (demoCustomer) {
          setSession({ userId: demoCustomer.id, loggedInAt: new Date().toISOString() })
          addToast(`Switched to User Mode (${demoCustomer.name.split(' ')[0]})`, 'info')
          if (route.path === '/admin') navigate('/')
        } else {
          setSession(null)
          if (route.path === '/admin') navigate('/')
        }
      }
    },
    [users, addToast, navigate, route.path]
  )

  const logout = useCallback(() => {
    setSession(null)
    addToast('Signed out successfully', 'info')
    if (route.path === '/admin' || route.path === '/account') {
      navigate('/')
    }
  }, [addToast, navigate, route.path])

  const updateUserProfile = useCallback(
    (userId, updates) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                ...updates,
                address: updates.address ? { ...u.address, ...updates.address } : u.address,
              }
            : u
        )
      )
      addToast('Profile updated successfully')
    },
    [addToast]
  )

  // Orders
  const placeOrder = useCallback(
    ({
      customerName,
      customerEmail,
      customerPhone = '',
      shippingAddress,
      deliveryInstructions = '',
      shippingMethod,
      shippingCost,
      paymentMethod,
    }) => {
      const orderItems = cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        variantName: item.variantName,
        price: item.product.price,
        compareAtPrice: item.product.compareAtPrice || null,
        quantity: item.quantity,
        image: item.product.image,
      }))
      const uniqueSuffix = `${8465 + orders.length}${Math.floor(10 + Math.random() * 89)}`
      const orderId = `ORD-${uniqueSuffix}`
      const invoiceNumber = `INV-${new Date().getFullYear()}-${uniqueSuffix}`
      const newOrder = {
        id: orderId,
        invoiceNumber,
        userId: currentUser?.id || null,
        customerName,
        customerEmail,
        customerPhone,
        createdAt: new Date().toISOString(),
        status: 'Processing',
        paymentMethod,
        shippingMethod,
        deliveryInstructions,
        shippingAddress,
        items: orderItems,
        subtotal: cartSubtotal,
        markdownSavings,
        discount: discountAmount,
        totalDiscountSaved,
        shippingCost,
        total: Math.max(0, cartSubtotal - discountAmount + shippingCost),
      }
      setOrders((prev) => [newOrder, ...prev])
      // Decrement inventory stock
      setProducts((prev) =>
        prev.map((p) => {
          const orderedQty = orderItems
            .filter((oi) => oi.productId === p.id)
            .reduce((sum, oi) => sum + oi.quantity, 0)
          if (!orderedQty) return p
          return { ...p, stock: Math.max(0, p.stock - orderedQty) }
        })
      )
      clearCart()
      addToast(`Order ${newOrder.id} confirmed! Invoice ${newOrder.invoiceNumber}`)
      return newOrder
    },
    [
      cartItems,
      cartSubtotal,
      clearCart,
      currentUser,
      discountAmount,
      markdownSavings,
      totalDiscountSaved,
      orders.length,
      addToast,
    ]
  )

  const updateOrderStatus = useCallback(
    (orderId, status) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
      addToast(`Order ${orderId} marked as ${status}`)
    },
    [addToast]
  )

  // Reviews
  const addProductReview = useCallback(
    (productId, { author, rating, title, comment }) => {
      const newReview = {
        id: generateId('rev'),
        author: author.trim() || 'Guest Shopper',
        rating: Number(rating),
        title: title.trim(),
        comment: comment.trim(),
        date: new Date().toISOString(),
      }
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p
          const nextReviews = [newReview, ...(p.reviews || [])]
          const avg =
            nextReviews.reduce((sum, r) => sum + Number(r.rating), 0) / nextReviews.length
          return {
            ...p,
            reviews: nextReviews,
            reviewCount: (p.reviewCount || 0) + 1,
            rating: Number(avg.toFixed(1)),
          }
        })
      )
      addToast('Thank you for sharing your review!')
    },
    [addToast]
  )

  // Admin CRUD: Products
  const saveProduct = useCallback(
    (data) => {
      if (data.id) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === data.id
              ? { ...p, ...data, slug: slugify(data.name || p.name) }
              : p
          )
        )
        addToast(`Updated "${data.name}"`)
      } else {
        const newProduct = {
          ...data,
          id: generateId('prod'),
          slug: slugify(data.name),
          sku: data.sku || `AURA-${Math.floor(100 + Math.random() * 900)}`,
          rating: 5.0,
          reviewCount: 0,
          reviews: [],
          createdAt: new Date().toISOString(),
        }
        setProducts((prev) => [newProduct, ...prev])
        addToast(`Added "${newProduct.name}" to catalog`)
      }
    },
    [addToast]
  )

  const deleteProduct = useCallback(
    (productId) => {
      const target = products.find((p) => p.id === productId)
      setProducts((prev) => prev.filter((p) => p.id !== productId))
      setCart((prev) => prev.filter((i) => i.productId !== productId))
      setWishlist((prev) => prev.filter((id) => id !== productId))
      addToast(`Deleted "${target?.name || 'product'}"`, 'info')
    },
    [products, addToast]
  )

  // Admin CRUD: Categories
  const saveCategory = useCallback(
    (data) => {
      if (data.id) {
        setCategories((prev) =>
          prev.map((c) => (c.id === data.id ? { ...c, ...data, slug: slugify(data.name) } : c))
        )
        addToast(`Updated category "${data.name}"`)
      } else {
        const next = {
          ...data,
          id: generateId('cat'),
          slug: slugify(data.name),
          image: data.image || 'images/ceramic-vase.jpg',
        }
        setCategories((prev) => [...prev, next])
        addToast(`Created category "${next.name}"`)
      }
    },
    [addToast]
  )

  const deleteCategory = useCallback(
    (catId) => {
      setCategories((prev) => prev.filter((c) => c.id !== catId))
      addToast('Category removed', 'info')
    },
    [addToast]
  )

  // Admin CRUD: Brands
  const saveBrand = useCallback(
    (data) => {
      if (data.id) {
        setBrands((prev) =>
          prev.map((b) => (b.id === data.id ? { ...b, ...data, slug: slugify(data.name) } : b))
        )
        addToast(`Updated brand "${data.name}"`)
      } else {
        const next = {
          ...data,
          id: generateId('brand'),
          slug: slugify(data.name),
        }
        setBrands((prev) => [...prev, next])
        addToast(`Created brand "${next.name}"`)
      }
    },
    [addToast]
  )

  const deleteBrand = useCallback(
    (brandId) => {
      setBrands((prev) => prev.filter((b) => b.id !== brandId))
      addToast('Brand removed', 'info')
    },
    [addToast]
  )

  // Admin CRUD: Coupons
  const applyPromoCode = useCallback(
    (rawCode) => {
      const clean = String(rawCode || '').trim().toUpperCase()
      if (!clean) {
        setPromoCode('')
        addToast('Promo code cleared', 'info')
        return false
      }
      const match = coupons.find((c) => c.code.toUpperCase() === clean && c.active)
      if (!match) {
        addToast('Invalid or inactive coupon code. Try WELCOME10.', 'error')
        return false
      }
      setPromoCode(match.code)
      addToast(`Coupon ${match.code} applied (${match.discountPercent}% off)!`)
      return true
    },
    [coupons, addToast]
  )

  const saveCoupon = useCallback(
    ({ id, code, discountPercent, description = '', active = true }) => {
      const cleanCode = code.trim().toUpperCase()
      const pct = Math.max(1, Math.min(90, Number(discountPercent) || 10))
      if (!cleanCode) return
      if (id) {
        setCoupons((prev) =>
          prev.map((c) =>
            c.id === id ? { ...c, code: cleanCode, discountPercent: pct, description, active } : c
          )
        )
        addToast(`Updated coupon ${cleanCode}`)
      } else {
        if (coupons.some((c) => c.code.toUpperCase() === cleanCode)) {
          addToast(`Coupon ${cleanCode} already exists`, 'error')
          return
        }
        const next = {
          id: generateId('coup'),
          code: cleanCode,
          discountPercent: pct,
          description: description.trim() || `${pct}% off storewide`,
          active,
        }
        setCoupons((prev) => [next, ...prev])
        addToast(`Created coupon ${cleanCode} (${pct}% off)`)
      }
    },
    [coupons, addToast]
  )

  const toggleCoupon = useCallback(
    (couponId) => {
      setCoupons((prev) =>
        prev.map((c) => {
          if (c.id !== couponId) return c
          const nextActive = !c.active
          addToast(`Coupon ${c.code} ${nextActive ? 'enabled' : 'disabled'}`, 'info')
          return { ...c, active: nextActive }
        })
      )
    },
    [addToast]
  )

  const deleteCoupon = useCallback(
    (couponId) => {
      const target = coupons.find((c) => c.id === couponId)
      setCoupons((prev) => prev.filter((c) => c.id !== couponId))
      if (target && promoCode.toUpperCase() === target.code.toUpperCase()) {
        setPromoCode('')
      }
      addToast(`Deleted coupon ${target?.code || ''}`, 'info')
    },
    [coupons, promoCode, addToast]
  )

  // Newsletter
  const subscribeNewsletter = useCallback(
    (email) => {
      const normalized = email.trim().toLowerCase()
      if (!normalized || !normalized.includes('@')) {
        addToast('Please enter a valid email address.', 'error')
        return false
      }
      if (newsletter.includes(normalized)) {
        addToast("You're already on the Aura journal list!", 'info')
        return true
      }
      setNewsletter((prev) => [...prev, normalized])
      addToast('Welcome! Use code WELCOME10 for 10% off your first order.')
      return true
    },
    [newsletter, addToast]
  )

  const resetDemoData = useCallback(() => {
    seedLocalStorageIfNeeded(true)
    const fresh = loadInitialState()
    setProducts(fresh.products)
    setCategories(fresh.categories)
    setBrands(fresh.brands)
    setUsers(fresh.users)
    setSession(fresh.session)
    setCart(fresh.cart)
    setWishlist(fresh.wishlist)
    setOrders(fresh.orders)
    setNewsletter(fresh.newsletter)
    setCoupons(DEFAULT_COUPONS)
    setPromoCode('')
    addToast('Demo store data has been reset to defaults.', 'info')
  }, [addToast])

  const getCategoryById = useCallback(
    (id) => categories.find((c) => c.id === id) || null,
    [categories]
  )

  const getBrandById = useCallback(
    (id) => brands.find((b) => b.id === id) || null,
    [brands]
  )

  const value = {
    // Data
    products,
    categories,
    brands,
    users,
    session,
    currentUser,
    cart,
    cartItems,
    cartCount,
    cartSubtotal,
    markdownSavings,
    discountAmount,
    totalDiscountSaved,
    cartTotalAfterDiscount,
    promoCode,
    setPromoCode,
    coupons,
    activeCoupon,
    wishlist,
    wishlistProducts,
    orders,
    newsletter,

    // Routing & UI state
    route,
    navigate,
    cartOpen,
    setCartOpen,
    wishlistOpen,
    setWishlistOpen,
    authModal,
    setAuthModal,
    quickViewProductId,
    quickViewProduct,
    setQuickViewProductId,
    toasts,
    addToast,
    dismissToast,

    // Helpers
    getCategoryById,
    getBrandById,

    // Actions
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
    saveCoupon,
    toggleCoupon,
    deleteCoupon,
    toggleWishlist,
    isWishlisted,
    moveWishlistToCart,
    moveCartItemToWishlist,
    login,
    register,
    logout,
    switchMode,
    updateUserProfile,
    placeOrder,
    updateOrderStatus,
    addProductReview,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveBrand,
    deleteBrand,
    subscribeNewsletter,
    resetDemoData,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
