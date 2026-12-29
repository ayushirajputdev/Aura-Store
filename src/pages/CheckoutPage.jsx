import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  MapPin,
  Printer,
  QrCode,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency, formatDate } from '../utils/format'

const FREE_DELIVERY_THRESHOLD = 500
const STANDARD_DELIVERY_FEE = 49
const EXPRESS_DELIVERY_FEE = 99

function MockUpiQr({ amount, app }) {
  // Deterministic decorative QR matrix for visual realism
  const pattern = [
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    1,0,0,0,0,0,1,0,0,1,0,1,1,0,0,0,0,0,1,
    1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,1,0,0,1,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,0,1,1,0,1,0,1,1,1,0,1,
    1,0,0,0,0,0,1,0,1,0,1,1,1,0,0,0,0,0,1,
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,
    1,0,1,1,0,1,1,1,0,1,1,0,1,1,0,1,0,1,1,
    0,1,0,0,1,0,0,1,1,0,0,1,0,0,1,0,1,1,0,
    1,1,0,1,1,1,1,0,1,1,0,1,1,0,1,1,0,0,1,
    0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,1,1,0,0,
    1,1,1,1,1,1,1,0,0,1,1,1,0,1,0,0,1,1,1,
    1,0,0,0,0,0,1,0,1,0,0,0,1,0,1,1,0,0,0,
    1,0,1,1,1,0,1,0,1,1,0,1,1,1,0,0,1,0,1,
    1,0,1,1,1,0,1,0,0,1,1,0,0,1,1,0,1,1,0,
    1,0,1,1,1,0,1,0,1,0,1,1,1,0,0,1,0,0,1,
    1,0,0,0,0,0,1,0,0,1,0,0,1,1,1,0,1,1,0,
    1,1,1,1,1,1,1,0,1,1,0,1,0,0,1,1,0,1,1,
  ]
  const size = 19

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2]">
      <div className="p-2.5 bg-white rounded-xl border border-[#DDD3C2] shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-28 h-28 text-[#263238]"
          shapeRendering="crispEdges"
          aria-label="Mock UPI QR Code"
        >
          {pattern.map((cell, idx) =>
            cell ? (
              <rect
                key={idx}
                x={idx % size}
                y={Math.floor(idx / size)}
                width={1}
                height={1}
                fill="currentColor"
              />
            ) : null
          )}
        </svg>
      </div>
      <div className="space-y-1.5 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6F2F1] text-[#006D77] text-[11px] font-bold">
          <QrCode size={12} />
          {app} Instant UPI
        </div>
        <p className="text-sm font-semibold text-[#263238]">
          Scan to pay <span className="text-[#006D77] tabular-nums">{formatCurrency(amount)}</span>
        </p>
        <p className="text-xs text-[#546E7A]">
          Merchant VPA: <span className="font-mono text-[#263238]">aurastore@okicici</span>
        </p>
        <p className="text-[11px] text-[#78909C]">
          Demo QR — click &ldquo;Place Order&rdquo; below to simulate instant UPI verification.
        </p>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  const {
    cartItems,
    cartSubtotal,
    markdownSavings,
    discountAmount,
    totalDiscountSaved,
    promoCode,
    applyPromoCode,
    currentUser,
    placeOrder,
    navigate,
    addToast,
  } = useStore()

  const [shippingMethod, setShippingMethod] = useState('standard')
  const [paymentOption, setPaymentOption] = useState('upi')
  const [upiApp, setUpiApp] = useState('GPay')
  const [promoInput, setPromoInput] = useState(promoCode)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    street: currentUser?.address?.street || '',
    city: currentUser?.address?.city || '',
    pincode: currentUser?.address?.zip || '',
    deliveryInstructions: '',
    upiId: '',
    cardName: currentUser?.name || '',
    cardNumber: '4532 8910 2245 4242',
    cardExpiry: '09/29',
    cardCvv: '418',
  })

  useEffect(() => {
    if (currentUser) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || currentUser.name || '',
        email: prev.email || currentUser.email || '',
        phone: prev.phone || currentUser.phone || '',
        street: prev.street || currentUser.address?.street || '',
        city: prev.city || currentUser.address?.city || '',
        pincode: prev.pincode || currentUser.address?.zip || '',
        cardName: prev.cardName || currentUser.name || '',
      }))
    }
  }, [currentUser])

  const afterDiscount = Math.max(0, cartSubtotal - discountAmount)
  const qualifiesFreeDelivery = afterDiscount >= FREE_DELIVERY_THRESHOLD
  const shippingCost =
    shippingMethod === 'express'
      ? EXPRESS_DELIVERY_FEE
      : qualifiesFreeDelivery
        ? 0
        : STANDARD_DELIVERY_FEE
  const grandTotal = afterDiscount + shippingCost

  const handleApplyPromo = (e) => {
    e.preventDefault()
    applyPromoCode(promoInput)
  }

  const formatCardInput = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
  }

  const handleSubmitOrder = (e) => {
    e.preventDefault()
    if (!cartItems.length) return

    if (paymentOption === 'upi' && form.upiId.trim() && !form.upiId.includes('@')) {
      addToast('Please enter a valid UPI ID (e.g. name@okaxis) or leave it blank to use QR.', 'error')
      return
    }

    const cleanCardDigits = form.cardNumber.replace(/\D/g, '')
    if (paymentOption === 'card' && cleanCardDigits.length < 12) {
      addToast('Please enter a valid demo card number.', 'error')
      return
    }

    const paymentLabel =
      paymentOption === 'upi'
        ? form.upiId.trim()
          ? `UPI (${upiApp} • ${form.upiId.trim()})`
          : `UPI (${upiApp} QR)`
        : paymentOption === 'card'
          ? `Card ending ••${(cleanCardDigits || '4242').slice(-4)}`
          : 'Cash on Delivery (COD)'

    const shippingLabel =
      shippingMethod === 'express'
        ? 'Express Delivery (1–2 business days)'
        : qualifiesFreeDelivery
          ? 'Standard Delivery — Free (3–5 business days)'
          : 'Standard Delivery (3–5 business days)'

    const created = placeOrder({
      customerName: form.name.trim(),
      customerEmail: form.email.trim(),
      customerPhone: form.phone.trim(),
      shippingAddress: {
        street: form.street.trim(),
        city: form.city.trim(),
        zip: form.pincode.trim(),
        pincode: form.pincode.trim(),
        country: 'India',
      },
      deliveryInstructions: form.deliveryInstructions.trim(),
      shippingMethod: shippingLabel,
      shippingCost,
      paymentMethod: paymentLabel,
    })
    setConfirmedOrder(created)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-3xl p-6 sm:p-10 shadow-lg space-y-6 animate-fade-in-up">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-[#E6F2F1] text-[#006D77] flex items-center justify-center mx-auto">
              <CheckCircle2 size={34} />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
              Order Confirmed
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#263238]">
              Thank you, {confirmedOrder.customerName.split(' ')[0]}!
            </h1>
            <p className="text-sm text-[#546E7A]">
              Your order has been placed and saved to your order history.
            </p>
          </div>

          {/* Order & Invoice Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#EDE4D3]/60 border border-[#DDD3C2] rounded-2xl p-4 text-sm">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A]">Order ID</p>
              <p className="font-mono font-bold text-[#263238] mt-0.5">{confirmedOrder.id}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A]">
                Invoice Number
              </p>
              <p className="font-mono font-bold text-[#006D77] mt-0.5 inline-flex items-center gap-1">
                <FileText size={14} />
                {confirmedOrder.invoiceNumber}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A]">Order Date</p>
              <p className="font-semibold text-[#263238] mt-0.5">{formatDate(confirmedOrder.createdAt)}</p>
            </div>
          </div>

          {/* Delivery & Payment Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-[#F5EFE6]/70 border border-[#DDD3C2] space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#006D77] flex items-center gap-1.5">
                <MapPin size={13} />
                Delivery Address
              </p>
              <p className="font-semibold text-[#263238]">{confirmedOrder.customerName}</p>
              <p className="text-xs text-[#546E7A]">
                {confirmedOrder.shippingAddress?.street}
              </p>
              <p className="text-xs text-[#546E7A]">
                {confirmedOrder.shippingAddress?.city} —{' '}
                {confirmedOrder.shippingAddress?.pincode || confirmedOrder.shippingAddress?.zip}
              </p>
              {confirmedOrder.customerPhone && (
                <p className="text-xs text-[#546E7A]">Phone: {confirmedOrder.customerPhone}</p>
              )}
              {confirmedOrder.deliveryInstructions && (
                <p className="text-xs text-[#546E7A] italic pt-1">
                  Note: &ldquo;{confirmedOrder.deliveryInstructions}&rdquo;
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#F5EFE6]/70 border border-[#DDD3C2] space-y-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#006D77]">
                  Delivery Speed
                </p>
                <p className="text-sm font-semibold text-[#263238] mt-0.5">
                  {confirmedOrder.shippingMethod}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#006D77]">
                  Payment Method
                </p>
                <p className="text-sm font-semibold text-[#263238] mt-0.5">
                  {confirmedOrder.paymentMethod}
                </p>
              </div>
            </div>
          </div>

          {/* Receipt Items */}
          <div className="bg-[#F5EFE6] rounded-2xl p-5 space-y-3 border border-[#DDD3C2]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#546E7A]">
              Order Receipt
            </p>
            <div className="divide-y divide-[#DDD3C2]">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantName}`}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3"
                >
                  <img
                    src={assetUrl(item.image)}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover bg-[#EDE4D3]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#263238] truncate">{item.name}</p>
                    <p className="text-xs text-[#546E7A]">
                      {item.variantName} × {item.quantity} ({formatCurrency(item.price)} each)
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#263238] tabular-nums">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#DDD3C2] space-y-1.5 text-sm">
              <div className="flex justify-between text-[#546E7A]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#263238]">
                  {formatCurrency(confirmedOrder.subtotal)}
                </span>
              </div>
              {confirmedOrder.totalDiscountSaved > 0 && (
                <div className="flex justify-between text-[#006D77]">
                  <span>Total Discount Saved</span>
                  <span className="tabular-nums font-semibold">
                    -{formatCurrency(confirmedOrder.totalDiscountSaved)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#546E7A]">
                <span>Delivery Fee</span>
                <span className="tabular-nums font-medium text-[#263238]">
                  {confirmedOrder.shippingCost === 0
                    ? 'Free'
                    : formatCurrency(confirmedOrder.shippingCost)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#DDD3C2] flex justify-between text-base font-bold text-[#006D77]">
                <span>
                  {confirmedOrder.paymentMethod.includes('COD') ? 'Total Due on Delivery' : 'Total Paid'}
                </span>
                <span className="tabular-nums">{formatCurrency(confirmedOrder.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => navigate('/account?tab=orders')}
                className="h-11 px-6 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/50 text-[#263238] text-sm font-semibold transition-colors cursor-pointer"
              >
                View Order History
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 px-5 rounded-xl border border-[#DDD3C2] bg-[#FFFDF9] hover:bg-[#F5EFE6] text-[#263238] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer size={15} />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#EDE4D3] text-[#006D77] flex items-center justify-center mx-auto">
          <ShoppingBag size={28} />
        </div>
        <h1 className="font-display text-3xl text-[#263238]">Your cart is empty</h1>
        <p className="text-sm text-[#546E7A]">
          Add a few calm essentials from the Aura Store collection before checking out.
        </p>
        <button
          onClick={() => navigate('/products')}
          className="mt-2 h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
        >
          Browse Collection
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">Checkout</p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
            Complete Your Order
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006D77] hover:underline cursor-pointer"
        >
          <ArrowLeft size={14} />
          Back to Cart
        </button>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Delivery Address */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238] flex items-center gap-2">
              <MapPin size={19} className="text-[#006D77]" />
              1. Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Aarav Sharma"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Phone</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="Flat 402, Palm Grove Residency, Indiranagar"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">City</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Pincode</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="560038"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                  Delivery Instructions <span className="font-normal text-[#78909C]">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={form.deliveryInstructions}
                  onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
                  placeholder="Gate code, landmark, or leave with security..."
                  className="w-full p-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77] resize-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Delivery Speed */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238] flex items-center gap-2">
              <Truck size={19} className="text-[#006D77]" />
              2. Delivery Speed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'standard',
                  title: 'Standard Delivery',
                  desc: qualifiesFreeDelivery
                    ? '3–5 business days • Free over ₹500'
                    : '3–5 business days',
                  price: qualifiesFreeDelivery ? 'Free' : formatCurrency(STANDARD_DELIVERY_FEE),
                },
                {
                  id: 'express',
                  title: 'Express Delivery',
                  desc: '1–2 business days • Priority dispatch',
                  price: formatCurrency(EXPRESS_DELIVERY_FEE),
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between gap-3 transition-all ${
                    shippingMethod === opt.id
                      ? 'border-[#006D77] bg-[#E6F2F1]/70'
                      : 'border-[#DDD3C2] bg-[#F5EFE6]/40 hover:border-[#83C5BE]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === opt.id}
                      onChange={() => setShippingMethod(opt.id)}
                      className="accent-[#006D77]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#263238]">{opt.title}</p>
                      <p className="text-xs text-[#546E7A]">{opt.desc}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#006D77] tabular-nums shrink-0">
                    {opt.price}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* 3. Payment Options */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238] flex items-center gap-2">
              <CreditCard size={19} className="text-[#006D77]" />
              3. Payment Method
            </h2>
            <p className="text-xs text-[#546E7A]">
              Simulated checkout — no real payment is processed.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'upi', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
                { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'cod', label: 'Pay Offline / COD', icon: Banknote },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setPaymentOption(id)}
                  className={`min-h-12 px-3 py-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentOption === id
                      ? 'bg-[#006D77] text-[#FFFDF9] border-[#006D77]'
                      : 'bg-[#F5EFE6]/60 text-[#263238] border-[#DDD3C2] hover:border-[#83C5BE]'
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* UPI Details */}
            {paymentOption === 'upi' && (
              <div className="space-y-4 pt-2">
                <div>
                  <p className="text-xs font-semibold text-[#546E7A] mb-2">Choose UPI App</p>
                  <div className="flex flex-wrap gap-2">
                    {['GPay', 'PhonePe', 'Paytm'].map((app) => (
                      <button
                        type="button"
                        key={app}
                        onClick={() => setUpiApp(app)}
                        className={`h-9 px-4 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          upiApp === app
                            ? 'bg-[#E6F2F1] text-[#006D77] border-[#006D77]'
                            : 'bg-[#F5EFE6]/60 text-[#263238] border-[#DDD3C2] hover:border-[#83C5BE]'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Enter UPI ID <span className="font-normal text-[#78909C]">(or scan QR below)</span>
                  </label>
                  <input
                    type="text"
                    value={form.upiId}
                    onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                    placeholder={
                      upiApp === 'GPay'
                        ? 'yourname@okaxis'
                        : upiApp === 'PhonePe'
                          ? 'yourname@ybl'
                          : 'yourname@paytm'
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>

                <MockUpiQr amount={grandTotal} app={upiApp} />
              </div>
            )}

            {/* Credit / Debit Card Details */}
            {paymentOption === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Name on Card
                  </label>
                  <input
                    type="text"
                    required
                    value={form.cardName}
                    onChange={(e) => setForm({ ...form, cardName: e.target.value })}
                    placeholder="Aarav Sharma"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Card Number (Demo)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.cardNumber}
                    onChange={(e) => setForm({ ...form, cardNumber: formatCardInput(e.target.value) })}
                    placeholder="4532 8910 2245 4242"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={form.cardExpiry}
                    onChange={(e) => setForm({ ...form, cardExpiry: e.target.value })}
                    placeholder="09/29"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={form.cardCvv}
                    onChange={(e) => setForm({ ...form, cardCvv: e.target.value.replace(/\D/g, '') })}
                    placeholder="418"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
              </div>
            )}

            {/* Cash on Delivery */}
            {paymentOption === 'cod' && (
              <div className="p-4 rounded-xl bg-[#F5EFE6]/70 border border-[#DDD3C2] text-sm text-[#263238] space-y-1">
                <p className="font-semibold text-[#006D77]">Pay Offline / Cash on Delivery</p>
                <p className="text-xs text-[#546E7A]">
                  Pay {formatCurrency(grandTotal)} in cash or via UPI to our delivery partner when your
                  package arrives.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-6 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display text-xl text-[#263238]">Order Summary</h2>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {cartItems.map(({ product, variantName, quantity, lineTotal }) => (
              <div key={`${product.id}-${variantName}`} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={assetUrl(product.image)}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-[#FFFDF9] border border-[#DDD3C2]"
                  />
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#006D77] text-[#FFFDF9] text-[10px] font-bold flex items-center justify-center">
                    {quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#263238] truncate">{product.name}</p>
                  <p className="text-xs text-[#546E7A]">{variantName}</p>
                </div>
                <span className="text-sm font-bold text-[#263238] tabular-nums">
                  {formatCurrency(lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-3 border-t border-[#DDD3C2]">
            <div className="relative flex-1">
              <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#546E7A]" />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code (WELCOME10)"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-xs uppercase text-[#263238] placeholder:normal-case focus:outline-none focus:border-[#006D77]"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyPromo}
              className="h-10 px-4 rounded-xl bg-[#FFFDF9] hover:bg-[#83C5BE]/50 border border-[#DDD3C2] text-xs font-semibold cursor-pointer transition-colors"
            >
              Apply
            </button>
          </div>

          <div className="space-y-2 text-sm pt-3 border-t border-[#DDD3C2]">
            <div className="flex justify-between text-[#546E7A]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#263238] tabular-nums">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>
            {markdownSavings > 0 && (
              <div className="flex justify-between text-[#006D77]">
                <span>Product Savings</span>
                <span className="font-semibold tabular-nums">-{formatCurrency(markdownSavings)}</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#006D77]">
                <span>Promo ({promoCode})</span>
                <span className="font-semibold tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#546E7A]">
              <span>Delivery Fee</span>
              <span className="font-semibold text-[#263238] tabular-nums">
                {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
              </span>
            </div>
            {totalDiscountSaved > 0 && (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#E6F2F1] text-[#006D77] text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles size={13} />
                  Total Discount Saved
                </span>
                <span className="tabular-nums">{formatCurrency(totalDiscountSaved)}</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t border-[#DDD3C2] text-lg font-bold text-[#263238]">
              <span>Grand Total</span>
              <span className="text-[#006D77] tabular-nums">{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            <Lock size={15} />
            Place Order — {formatCurrency(grandTotal)}
          </button>
        </aside>
      </form>
    </div>
  )
}
