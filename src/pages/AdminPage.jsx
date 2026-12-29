import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  DollarSign,
  Edit3,
  Layers,
  LogOut,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Ticket,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { DELIVERY_BRANDS, PRESET_IMAGE_OPTIONS } from '../data/seedData'
import { assetUrl, formatCurrency, formatDate } from '../utils/format'

const EMPTY_PRODUCT = {
  id: '',
  name: '',
  sku: '',
  categoryId: '',
  brandId: '',
  deliveryBrand: DELIVERY_BRANDS[0].name,
  regularPrice: '',
  salePrice: '',
  stock: 10,
  badge: '',
  featured: false,
  image: PRESET_IMAGE_OPTIONS[0].path,
  keywords: '',
  shortDescription: '',
  description: '',
}

function formatAddress(addr) {
  if (!addr) return '—'
  const parts = [
    addr.street,
    addr.city,
    addr.state,
    addr.pincode || addr.zip,
    addr.country,
  ].filter(Boolean)
  return parts.length ? parts.join(', ') : '—'
}

const orderStatusBadge = (status) => {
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

export default function AdminPage() {
  const {
    currentUser,
    products,
    categories,
    brands,
    orders,
    users,
    coupons,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveBrand,
    deleteBrand,
    saveCoupon,
    toggleCoupon,
    deleteCoupon,
    updateOrderStatus,
    resetDemoData,
    setAuthModal,
    switchMode,
    logout,
    navigate,
  } = useStore()

  const [tab, setTab] = useState('overview')
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT)
  const [catForm, setCatForm] = useState({ id: '', name: '', description: '' })
  const [brandForm, setBrandForm] = useState({ id: '', name: '', origin: '', description: '' })
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: 10, description: '' })

  // Map productId -> total sold quantity across non-cancelled orders
  const soldByProduct = useMemo(() => {
    const map = {}
    orders.forEach((order) => {
      if (order.status === 'Cancelled') return
      order.items.forEach((item) => {
        map[item.productId] = (map[item.productId] || 0) + item.quantity
      })
    })
    return map
  }, [orders])

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#E6F2F1] text-[#006D77] flex items-center justify-center mx-auto">
          <ShieldCheck size={30} />
        </div>
        <h1 className="font-display text-3xl text-[#263238]">Admin access required</h1>
        <p className="text-sm text-[#546E7A]">
          Sign in with the demo administrator account (<strong>admin@store.com</strong> /{' '}
          <strong>admin123</strong>) to manage products, orders, categories, and brands.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            onClick={() => setAuthModal({ open: true, mode: 'admin' })}
            className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
          >
            Open Admin Login
          </button>
          <button
            onClick={() => navigate('/')}
            className="h-11 px-6 rounded-xl bg-[#EDE4D3] text-[#263238] text-sm font-semibold cursor-pointer"
          >
            Back Home
          </button>
        </div>
      </div>
    )
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0)
  const lowStockProducts = products.filter((p) => p.stock <= 10)
  const customerUsers = users.filter((u) => u.role !== 'admin')

  const categoryStats = categories.map((cat) => {
    const count = products.filter((p) => p.categoryId === cat.id).length
    const stock = products
      .filter((p) => p.categoryId === cat.id)
      .reduce((sum, p) => sum + p.stock, 0)
    return { ...cat, count, stock }
  })
  const maxStock = Math.max(...categoryStats.map((c) => c.stock), 1)

  const openNewProduct = () => {
    setProductForm({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?.id || '',
      brandId: brands[0]?.id || '',
    })
    setProductModalOpen(true)
  }

  const openEditProduct = (p) => {
    const hasSale = Boolean(p.compareAtPrice && p.compareAtPrice > p.price)
    setProductForm({
      ...p,
      regularPrice: hasSale ? p.compareAtPrice : p.price,
      salePrice: hasSale ? p.price : '',
      keywords: p.keywords || '',
      badge: p.badge ?? '',
    })
    setProductModalOpen(true)
  }

  const handleSaveProduct = (e) => {
    e.preventDefault()
    const regular = Number(productForm.regularPrice) || 0
    const sale = productForm.salePrice !== '' ? Number(productForm.salePrice) : null
    const hasValidDiscount = sale !== null && sale > 0 && sale < regular

    saveProduct({
      ...productForm,
      price: hasValidDiscount ? sale : regular,
      compareAtPrice: hasValidDiscount ? regular : null,
      stock: Number(productForm.stock) || 0,
      badge: productForm.badge || (hasValidDiscount ? 'Sale' : null),
      keywords: productForm.keywords?.trim() || '',
      shortDescription:
        productForm.shortDescription?.trim() ||
        productForm.description?.trim().slice(0, 120) ||
        productForm.name.trim(),
      variants: productForm.variants?.length
        ? productForm.variants
        : [{ id: 'v1', name: 'Standard', color: '#006D77' }],
      highlights: productForm.highlights?.length ? productForm.highlights : [],
      specs: productForm.specs || {},
    })
    setProductModalOpen(false)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProductForm((prev) => ({ ...prev, image: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveCategory = (e) => {
    e.preventDefault()
    if (!catForm.name.trim()) return
    saveCategory({
      id: catForm.id || undefined,
      name: catForm.name.trim(),
      description: catForm.description.trim(),
      image: PRESET_IMAGE_OPTIONS[0].path,
    })
    setCatForm({ id: '', name: '', description: '' })
  }

  const handleSaveBrand = (e) => {
    e.preventDefault()
    if (!brandForm.name.trim()) return
    saveBrand({
      id: brandForm.id || undefined,
      name: brandForm.name.trim(),
      origin: brandForm.origin.trim(),
      description: brandForm.description.trim(),
    })
    setBrandForm({ id: '', name: '', origin: '', description: '' })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Teal Admin Header */}
      <div className="bg-[#006D77] text-[#FFFDF9] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#83C5BE]">
            <ShieldCheck size={14} />
            Aura Store Management
          </span>
          <h1 className="font-display text-3xl sm:text-4xl mt-1">Admin Dashboard</h1>
          <p className="text-sm text-[#E6F2F1]/85 mt-1">
            All catalog, order, and user updates sync live with the storefront.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={openNewProduct}
            className="h-10 px-4 rounded-xl bg-[#83C5BE] hover:bg-[#FFFDF9] text-[#263238] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus size={15} />
            Insert Product
          </button>
          <button
            onClick={() => switchMode('customer')}
            className="h-10 px-4 rounded-xl bg-[#00555E] hover:bg-[#83C5BE] hover:text-[#263238] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeftRight size={14} />
            Switch to User Mode
          </button>
          <button
            onClick={resetDemoData}
            className="h-10 px-4 rounded-xl bg-[#00555E] hover:bg-[#263238] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
            Reset Demo Data
          </button>
          <button
            onClick={logout}
            className="h-10 px-3.5 rounded-xl bg-[#263238]/60 hover:bg-[#263238] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DDD3C2] pb-3">
        {[
          { id: 'overview', label: 'Overview', icon: DollarSign },
          { id: 'products', label: `Products (${products.length})`, icon: Boxes },
          { id: 'orders', label: `Orders & Payments (${orders.length})`, icon: ShoppingBag },
          { id: 'categories', label: `Categories (${categories.length})`, icon: Layers },
          { id: 'brands', label: `Brands (${brands.length})`, icon: Tag },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Ticket },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`h-10 px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              tab === id
                ? 'bg-[#006D77] text-[#FFFDF9] shadow-xs'
                : 'bg-[#EDE4D3] text-[#263238] hover:bg-[#83C5BE]/45'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* 5 Overview Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: 'Total Revenue',
                value: formatCurrency(totalRevenue),
                icon: DollarSign,
                sub: 'Excludes cancelled orders',
              },
              {
                label: 'Total Orders',
                value: orders.length,
                icon: ShoppingBag,
                sub: `${orders.filter((o) => o.status === 'Pending').length} pending`,
              },
              {
                label: 'Total Products',
                value: products.length,
                icon: Package,
                sub: `${categories.length} categories • ${brands.length} brands`,
              },
              {
                label: 'Low Stock Alerts',
                value: lowStockProducts.length,
                icon: AlertTriangle,
                sub: lowStockProducts.length > 0 ? 'Items with ≤ 10 units' : 'All stock healthy',
                alert: lowStockProducts.length > 0,
              },
              {
                label: 'Registered Users',
                value: users.length,
                icon: Users,
                sub: `${customerUsers.length} customers`,
              },
            ].map(({ label, value, icon: Icon, sub, alert }) => (
              <div
                key={label}
                className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-5 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A]">
                    {label}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      alert
                        ? 'bg-[#FDF2F0] text-[#B24B3B]'
                        : 'bg-[#E6F2F1] text-[#006D77]'
                    }`}
                  >
                    <Icon size={16} />
                  </span>
                </div>
                <p className="text-2xl sm:text-3xl font-bold text-[#263238] tabular-nums">
                  {value}
                </p>
                <p className={`text-xs ${alert ? 'text-[#B24B3B] font-medium' : 'text-[#78909C]'}`}>
                  {sub}
                </p>
              </div>
            ))}
          </div>

          {/* Inventory by Category Bar Chart */}
          <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238]">Inventory Stock by Category</h2>
            <div className="space-y-3.5">
              {categoryStats.map((cat) => (
                <div key={cat.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#263238]">
                      {cat.name} ({cat.count} items)
                    </span>
                    <span className="text-[#006D77] tabular-nums">{cat.stock} units</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#EDE4D3] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#006D77] transition-all duration-500"
                      style={{ width: `${Math.max(6, (cat.stock / maxStock) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#006D77] text-[#FFFDF9] flex items-center justify-between">
              <h2 className="font-display text-lg">Recent Orders</h2>
              <button
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-[#83C5BE] hover:underline cursor-pointer"
              >
                Manage All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#EDE4D3]/60 text-xs uppercase text-[#546E7A]">
                  <tr>
                    <th className="text-left px-5 py-3">Order</th>
                    <th className="text-left px-5 py-3">Customer</th>
                    <th className="text-left px-5 py-3">Date</th>
                    <th className="text-left px-5 py-3">Status</th>
                    <th className="text-right px-5 py-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE4D3]">
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-[#F5EFE6]/50">
                      <td className="px-5 py-3 font-bold text-[#263238]">{order.id}</td>
                      <td className="px-5 py-3 text-[#546E7A]">{order.customerName}</td>
                      <td className="px-5 py-3 text-[#546E7A]">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${orderStatusBadge(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-bold tabular-nums">
                        {formatCurrency(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#006D77] text-[#FFFDF9] flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg">All Products</h2>
              <p className="text-xs text-[#E6F2F1]/80">
                Insert new items or edit existing titles, categories, discounts, and stock.
              </p>
            </div>
            <button
              onClick={openNewProduct}
              className="h-9 px-3.5 rounded-lg bg-[#83C5BE] hover:bg-[#FFFDF9] text-[#263238] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus size={14} /> Insert New Product
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EDE4D3]/60 text-xs uppercase text-[#546E7A]">
                <tr>
                  <th className="text-left px-5 py-3">ID</th>
                  <th className="text-left px-5 py-3">Title &amp; Image</th>
                  <th className="text-left px-5 py-3">Category / Brand</th>
                  <th className="text-right px-5 py-3">Price / Sale Price</th>
                  <th className="text-right px-5 py-3">Total Sold</th>
                  <th className="text-center px-5 py-3">Stock Status</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D3]">
                {products.map((p) => {
                  const hasSale = Boolean(p.compareAtPrice && p.compareAtPrice > p.price)
                  const totalSold = soldByProduct[p.id] || 0
                  const stockLabel =
                    p.stock <= 0
                      ? 'Out of Stock'
                      : p.stock <= 10
                        ? `Low Stock (${p.stock})`
                        : `In Stock (${p.stock})`
                  const stockClass =
                    p.stock <= 0
                      ? 'bg-[#FDF2F0] text-[#A43E2D]'
                      : p.stock <= 10
                        ? 'bg-[#FFF3CD] text-[#856404]'
                        : 'bg-[#E6F2F1] text-[#006D77]'

                  return (
                    <tr key={p.id} className="hover:bg-[#F5EFE6]/50">
                      <td className="px-5 py-3">
                        <p className="font-mono text-xs font-bold text-[#263238]">{p.id}</p>
                        <p className="font-mono text-[11px] text-[#78909C]">{p.sku}</p>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={assetUrl(p.image)}
                            alt={p.name}
                            className="w-11 h-11 rounded-lg object-cover bg-[#EDE4D3] border border-[#DDD3C2] shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-semibold text-[#263238] truncate">{p.name}</p>
                            {p.keywords && (
                              <p className="text-[11px] text-[#78909C] truncate">
                                Keywords: {p.keywords}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#546E7A]">
                        <p className="font-medium text-[#263238]">
                          {categories.find((c) => c.id === p.categoryId)?.name || '—'}
                        </p>
                        <p>{brands.find((b) => b.id === p.brandId)?.name || '—'}</p>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {hasSale ? (
                          <div>
                            <span className="font-bold text-[#006D77]">
                              {formatCurrency(p.price)}
                            </span>
                            <div className="text-xs text-[#78909C] line-through">
                              {formatCurrency(p.compareAtPrice)}
                            </div>
                          </div>
                        ) : (
                          <span className="font-bold text-[#263238]">
                            {formatCurrency(p.price)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-[#263238] tabular-nums">
                        {totalSold}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${stockClass}`}
                        >
                          {stockLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditProduct(p)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#006D77] hover:bg-[#E6F2F1] inline-flex items-center gap-1 cursor-pointer"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit3 size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#B24B3B] hover:bg-[#FDF2F0] inline-flex items-center gap-1 cursor-pointer"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS & PAYMENTS */}
      {tab === 'orders' && (
        <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#006D77] text-[#FFFDF9]">
            <h2 className="font-display text-lg">All Orders &amp; Payments</h2>
            <p className="text-xs text-[#E6F2F1]/80">
              Review delivery addresses, payment methods, and update fulfillment status.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EDE4D3]/60 text-xs uppercase text-[#546E7A]">
                <tr>
                  <th className="text-left px-5 py-3">Order &amp; Invoice</th>
                  <th className="text-left px-5 py-3">Customer</th>
                  <th className="text-left px-5 py-3">Delivery Address</th>
                  <th className="text-left px-5 py-3">Payment Method</th>
                  <th className="text-left px-5 py-3">Items</th>
                  <th className="text-right px-5 py-3">Total</th>
                  <th className="text-left px-5 py-3">Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D3]">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F5EFE6]/50 align-top">
                    <td className="px-5 py-3.5">
                      <p className="font-mono font-bold text-[#263238]">{order.id}</p>
                      <p className="font-mono text-[11px] text-[#006D77]">
                        {order.invoiceNumber || `INV-${order.id.replace(/^ORD-/, '')}`}
                      </p>
                      <p className="text-[11px] text-[#78909C] mt-0.5">
                        {formatDate(order.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#263238]">{order.customerName}</p>
                      <p className="text-xs text-[#78909C]">{order.customerEmail}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-[#78909C]">{order.customerPhone}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 max-w-xs text-xs text-[#546E7A]">
                      <p>{formatAddress(order.shippingAddress)}</p>
                      {order.deliveryInstructions && (
                        <p className="italic text-[#78909C] mt-0.5">
                          Note: {order.deliveryInstructions}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#263238]">
                      <p className="font-medium">{order.paymentMethod}</p>
                      <p className="text-[#78909C] mt-0.5">{order.shippingMethod}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#546E7A]">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-[#006D77] tabular-nums">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="h-8 px-2.5 rounded-lg bg-[#F5EFE6] border border-[#DDD3C2] text-xs font-semibold text-[#263238] focus:outline-none focus:border-[#006D77] cursor-pointer"
                      >
                        {[
                          'Pending',
                          'Confirmed',
                          'Processing',
                          'Shipped',
                          'Delivered',
                          'Cancelled',
                        ].map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display text-xl text-[#263238]">
              {catForm.id ? 'Edit Category' : 'Add Category'}
            </h3>
            <input
              type="text"
              required
              placeholder="Category name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
            />
            <textarea
              rows={3}
              placeholder="Short description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77] resize-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                {catForm.id ? 'Update' : 'Create'}
              </button>
              {catForm.id && (
                <button
                  type="button"
                  onClick={() => setCatForm({ id: '', name: '', description: '' })}
                  className="h-10 px-3 rounded-xl bg-[#FFFDF9] text-xs font-semibold border border-[#DDD3C2] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h4 className="font-display text-lg text-[#263238]">{cat.name}</h4>
                  <p className="text-xs text-[#546E7A] mt-1">{cat.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EDE4D3]">
                  <span className="text-xs font-semibold text-[#006D77]">
                    {products.filter((p) => p.categoryId === cat.id).length} products
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setCatForm(cat)}
                      className="p-1.5 rounded-lg text-[#006D77] hover:bg-[#E6F2F1] cursor-pointer"
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="p-1.5 rounded-lg text-[#B24B3B] hover:bg-[#FDF2F0] cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BRANDS */}
      {tab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveBrand}
            className="lg:col-span-4 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display text-xl text-[#263238]">
              {brandForm.id ? 'Edit Brand' : 'Add Brand'}
            </h3>
            <input
              type="text"
              required
              placeholder="Brand name"
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
            />
            <input
              type="text"
              placeholder="Origin (e.g., Jaipur, India)"
              value={brandForm.origin}
              onChange={(e) => setBrandForm({ ...brandForm, origin: e.target.value })}
              className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
            />
            <textarea
              rows={3}
              placeholder="Brand story"
              value={brandForm.description}
              onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77] resize-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 h-10 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                {brandForm.id ? 'Update' : 'Create'}
              </button>
              {brandForm.id && (
                <button
                  type="button"
                  onClick={() => setBrandForm({ id: '', name: '', origin: '', description: '' })}
                  className="h-10 px-3 rounded-xl bg-[#FFFDF9] text-xs font-semibold border border-[#DDD3C2] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <h4 className="font-display text-lg text-[#263238]">{brand.name}</h4>
                  <p className="text-[11px] font-semibold text-[#006D77]">{brand.origin}</p>
                  <p className="text-xs text-[#546E7A] mt-1.5">{brand.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EDE4D3]">
                  <span className="text-xs font-medium text-[#546E7A]">
                    {products.filter((p) => p.brandId === brand.id).length} products
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setBrandForm(brand)}
                      className="p-1.5 rounded-lg text-[#006D77] hover:bg-[#E6F2F1] cursor-pointer"
                      aria-label={`Edit ${brand.name}`}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => deleteBrand(brand.id)}
                      className="p-1.5 rounded-lg text-[#B24B3B] hover:bg-[#FDF2F0] cursor-pointer"
                      aria-label={`Delete ${brand.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!couponForm.code.trim()) return
              saveCoupon({
                code: couponForm.code.trim().toUpperCase(),
                discountPercent: Number(couponForm.discountPercent) || 10,
                description: couponForm.description.trim(),
                active: true,
              })
              setCouponForm({ code: '', discountPercent: 10, description: '' })
            }}
            className="lg:col-span-4 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-display text-xl text-[#263238]">Create Coupon Code</h3>
            <div>
              <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                Coupon Code
              </label>
              <input
                type="text"
                required
                placeholder="e.g., FESTIVE20"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm font-mono uppercase focus:outline-none focus:border-[#006D77]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                Discount Percentage (%)
              </label>
              <input
                type="number"
                min={1}
                max={90}
                required
                value={couponForm.discountPercent}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discountPercent: e.target.value })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                Description
              </label>
              <input
                type="text"
                placeholder="e.g., 20% off festive sale"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-bold text-[#006D77]">
                        {c.code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-bold">
                        {c.discountPercent}% OFF
                      </span>
                    </div>
                    <p className="text-xs text-[#546E7A] mt-1">{c.description}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      c.active
                        ? 'bg-[#E6F2F1] text-[#006D77]'
                        : 'bg-[#EDE4D3] text-[#78909C]'
                    }`}
                  >
                    {c.active ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EDE4D3]">
                  <button
                    type="button"
                    onClick={() => toggleCoupon(c.id)}
                    className="h-8 px-3 rounded-lg bg-[#EDE4D3] hover:bg-[#83C5BE]/45 text-xs font-semibold text-[#263238] transition-colors cursor-pointer"
                  >
                    {c.active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 rounded-lg text-[#B24B3B] hover:bg-[#FDF2F0] cursor-pointer"
                    aria-label={`Delete coupon ${c.code}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 bg-[#006D77] text-[#FFFDF9]">
            <h2 className="font-display text-lg">Registered Accounts</h2>
            <p className="text-xs text-[#E6F2F1]/80">
              View registered customers, contact details, and total order counts.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#EDE4D3]/60 text-xs uppercase text-[#546E7A]">
                <tr>
                  <th className="text-left px-5 py-3">Name</th>
                  <th className="text-left px-5 py-3">Email &amp; Phone</th>
                  <th className="text-left px-5 py-3">Role</th>
                  <th className="text-left px-5 py-3">Joined</th>
                  <th className="text-right px-5 py-3">Total Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE4D3]">
                {users.map((u) => {
                  const userOrderCount = orders.filter(
                    (o) =>
                      o.userId === u.id ||
                      o.customerEmail?.toLowerCase() === u.email.toLowerCase()
                  ).length
                  return (
                    <tr key={u.id} className="hover:bg-[#F5EFE6]/50">
                      <td className="px-5 py-3 font-semibold text-[#263238]">{u.name}</td>
                      <td className="px-5 py-3">
                        <p className="text-[#263238]">{u.email}</p>
                        {u.phone && <p className="text-xs text-[#78909C]">{u.phone}</p>}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                            u.role === 'admin'
                              ? 'bg-[#006D77] text-[#FFFDF9]'
                              : 'bg-[#EDE4D3] text-[#263238]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[#546E7A]">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3 text-right font-bold text-[#006D77] tabular-nums">
                        {userOrderCount}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Insert / Edit Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#263238]/50 backdrop-blur-[2px]"
            onClick={() => setProductModalOpen(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl border border-[#DDD3C2] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="px-6 py-4 bg-[#006D77] text-[#FFFDF9] flex items-center justify-between">
              <h2 className="font-display text-xl">
                {productForm.id ? 'Edit Product' : 'Insert New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#00555E] cursor-pointer"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="e.g., Handcrafted Terracotta Planter"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Category</label>
                <select
                  value={productForm.categoryId}
                  onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Brand</label>
                <select
                  value={productForm.brandId}
                  onChange={(e) => setProductForm({ ...productForm, brandId: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Regular Price (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  step="1"
                  required
                  value={productForm.regularPrice}
                  onChange={(e) =>
                    setProductForm({ ...productForm, regularPrice: e.target.value })
                  }
                  placeholder="1499"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Sale / Discount Price (₹){' '}
                  <span className="font-normal text-[#78909C]">(optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={productForm.salePrice}
                  onChange={(e) =>
                    setProductForm({ ...productForm, salePrice: e.target.value })
                  }
                  placeholder="Leave blank if no discount"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Badge</label>
                <select
                  value={productForm.badge}
                  onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                >
                  <option value="">None</option>
                  <option value="New">New</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="Sale">Sale</option>
                  <option value="Limited">Limited</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Search Keywords <span className="font-normal text-[#78909C]">(comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={productForm.keywords}
                  onChange={(e) => setProductForm({ ...productForm, keywords: e.target.value })}
                  placeholder="ceramic, vase, minimalist, stoneware, decor"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Delivery Brand
                </label>
                <select
                  value={productForm.deliveryBrand || DELIVERY_BRANDS[0].name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, deliveryBrand: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                >
                  {DELIVERY_BRANDS.map((carrier) => (
                    <option key={carrier.id} value={carrier.name}>
                      {carrier.name} ({carrier.eta})
                    </option>
                  ))}
                </select>
              </div>

              {/* Image URL / Preset / Base64 Upload */}
              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-semibold text-[#546E7A]">
                  Product Image (Image URL, Studio Preset, or Upload File)
                </label>
                <div className="flex items-start gap-3">
                  <img
                    src={assetUrl(productForm.image)}
                    alt="Preview"
                    className="w-16 h-16 rounded-xl object-cover bg-[#EDE4D3] border border-[#DDD3C2] shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <select
                        value={
                          PRESET_IMAGE_OPTIONS.some((o) => o.path === productForm.image)
                            ? productForm.image
                            : ''
                        }
                        onChange={(e) =>
                          e.target.value && setProductForm({ ...productForm, image: e.target.value })
                        }
                        className="h-9 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-xs"
                      >
                        <option value="">Choose studio preset...</option>
                        {PRESET_IMAGE_OPTIONS.map((opt) => (
                          <option key={opt.path} value={opt.path}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <label className="h-9 px-3 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/40 text-[#263238] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                        <Upload size={13} />
                        Upload Image (Base64)
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Paste Image URL or path (e.g., https://... or images/ceramic-vase.jpg)"
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                      className="w-full h-9 px-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-xs focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                    />
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  required
                  value={productForm.shortDescription}
                  onChange={(e) =>
                    setProductForm({ ...productForm, shortDescription: e.target.value })
                  }
                  placeholder="One-line summary shown on product cards"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  placeholder="Detailed craftsmanship, materials, and care notes..."
                  className="w-full p-3 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77] resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-[#EDE4D3]/60 border-t border-[#DDD3C2] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="h-10 px-4 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
              >
                {productForm.id ? 'Save Changes' : 'Insert Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
