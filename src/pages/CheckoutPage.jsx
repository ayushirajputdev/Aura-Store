import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShoppingBag,
  Tag,
  Truck,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency, formatDate } from '../utils/format'

export default function CheckoutPage() {
  const {
    cartItems,
    cartSubtotal,
    discountAmount,
    promoCode,
    setPromoCode,
    currentUser,
    placeOrder,
    navigate,
    addToast,
  } = useStore()

  const [shippingMethod, setShippingMethod] = useState('standard')
  const [paymentOption, setPaymentOption] = useState('card')
  const [promoInput, setPromoInput] = useState(promoCode)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    street: currentUser?.address?.street || '',
    city: currentUser?.address?.city || '',
    state: currentUser?.address?.state || '',
    zip: currentUser?.address?.zip || '',
    country: currentUser?.address?.country || 'United States',
    cardLast4: '4242',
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
        state: prev.state || currentUser.address?.state || '',
        zip: prev.zip || currentUser.address?.zip || '',
        country: prev.country || currentUser.address?.country || 'United States',
      }))
    }
  }, [currentUser])

  const afterDiscount = Math.max(0, cartSubtotal - discountAmount)
  const qualifiesFreeShipping = afterDiscount >= 100
  const shippingCost =
    shippingMethod === 'express' ? 14 : qualifiesFreeShipping ? 0 : 9
  const grandTotal = afterDiscount + shippingCost

  const handleApplyPromo = (e) => {
    e.preventDefault()
    const clean = promoInput.trim().toUpperCase()
    if (!clean) {
      setPromoCode('')
      return
    }
    if (clean === 'AURA10' || clean === 'WELCOME15') {
      setPromoCode(clean)
      addToast(`Code ${clean} applied!`)
    } else {
      addToast('Valid demo codes: AURA10 (10% off) or WELCOME15 (15% off).', 'info')
    }
  }

  const handleSubmitOrder = (e) => {
    e.preventDefault()
    if (!cartItems.length) return
    const paymentLabel =
      paymentOption === 'card'
        ? `Card ending ••${(form.cardLast4 || '4242').slice(-4)}`
        : paymentOption === 'apple'
          ? 'Apple Pay'
          : 'Cash on Delivery'
    const shippingLabel =
      shippingMethod === 'express'
        ? 'Express Shipping (1–2 days)'
        : qualifiesFreeShipping
          ? 'Standard Free Shipping'
          : 'Standard Shipping (3–5 days)'

    const created = placeOrder({
      customerName: form.name.trim(),
      customerEmail: form.email.trim(),
      shippingAddress: {
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        zip: form.zip.trim(),
        country: form.country.trim(),
      },
      shippingMethod: shippingLabel,
      shippingCost,
      paymentMethod: paymentLabel,
    })
    setConfirmedOrder(created)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-3xl p-8 sm:p-10 text-center shadow-lg space-y-6 animate-fade-in-up">
          <div className="w-16 h-16 rounded-full bg-[#E6F2F1] text-[#006D77] flex items-center justify-center mx-auto">
            <CheckCircle2 size={34} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
              Order Confirmed
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
              Thank you, {confirmedOrder.customerName.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#546E7A] mt-2">
              Order <strong className="text-[#263238]">{confirmedOrder.id}</strong> was placed on{' '}
              {formatDate(confirmedOrder.createdAt)}. A receipt has been saved to your account.
            </p>
          </div>

          <div className="bg-[#F5EFE6] rounded-2xl p-5 text-left space-y-3 border border-[#DDD3C2]">
            {confirmedOrder.items.map((item) => (
              <div key={`${item.productId}-${item.variantName}`} className="flex items-center gap-3">
                <img
                  src={assetUrl(item.image)}
                  alt={item.name}
                  className="w-12 h-12 rounded-lg object-cover bg-[#EDE4D3]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#263238] truncate">{item.name}</p>
                  <p className="text-xs text-[#546E7A]">
                    {item.variantName} × {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#263238] tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-[#DDD3C2] flex justify-between text-sm font-bold text-[#006D77]">
              <span>Total Paid</span>
              <span className="tabular-nums">{formatCurrency(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/products')}
              className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
            {currentUser && (
              <button
                onClick={() => navigate('/account?tab=orders')}
                className="h-11 px-6 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/50 text-[#263238] text-sm font-semibold transition-colors cursor-pointer"
              >
                View Order History
              </button>
            )}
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
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">Checkout</p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
          Complete Your Order
        </h1>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contact & Shipping Address */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238]">1. Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Maya Lin"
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
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (415) 555-0148"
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
                  placeholder="418 Pacific Avenue, Apt 3B"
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
                  placeholder="San Francisco"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="CA"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">ZIP</label>
                  <input
                    type="text"
                    required
                    value={form.zip}
                    onChange={(e) => setForm({ ...form, zip: e.target.value })}
                    placeholder="94133"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm focus:bg-[#FFFDF9] focus:outline-none focus:border-[#006D77]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Delivery Method */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238] flex items-center gap-2">
              <Truck size={19} className="text-[#006D77]" />
              2. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'standard',
                  title: 'Standard Shipping',
                  desc: '3–5 business days',
                  price: qualifiesFreeShipping ? 'Free' : '$9.00',
                },
                {
                  id: 'express',
                  title: 'Express Courier',
                  desc: '1–2 business days',
                  price: '$14.00',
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
                  <span className="text-sm font-bold text-[#006D77] tabular-nums">{opt.price}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Payment */}
          <section className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl text-[#263238] flex items-center gap-2">
              <CreditCard size={19} className="text-[#006D77]" />
              3. Payment Method
            </h2>
            <p className="text-xs text-[#546E7A]">
              Simulated checkout — no real card is charged.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'apple', label: 'Apple Pay' },
                { id: 'cod', label: 'Cash on Delivery' },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentOption(m.id)}
                  className={`h-11 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    paymentOption === m.id
                      ? 'bg-[#006D77] text-[#FFFDF9] border-[#006D77]'
                      : 'bg-[#F5EFE6]/60 text-[#263238] border-[#DDD3C2] hover:border-[#83C5BE]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            {paymentOption === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">
                    Demo Card Last 4 Digits
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={form.cardLast4}
                    onChange={(e) =>
                      setForm({ ...form, cardLast4: e.target.value.replace(/\D/g, '') })
                    }
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:outline-none focus:border-[#006D77]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Expiry</label>
                  <input
                    type="text"
                    defaultValue="09/29"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F5EFE6]/60 border border-[#DDD3C2] text-sm font-mono focus:outline-none focus:border-[#006D77]"
                  />
                </div>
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
                placeholder="Promo code (AURA10)"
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
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#006D77]">
                <span>Promo ({promoCode})</span>
                <span className="font-semibold tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#546E7A]">
              <span>Shipping</span>
              <span className="font-semibold text-[#263238] tabular-nums">
                {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#DDD3C2] text-lg font-bold text-[#263238]">
              <span>Total</span>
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
