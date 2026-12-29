import { useState } from 'react'
import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency } from '../utils/format'

const FREE_DELIVERY_THRESHOLD = 500
const STANDARD_DELIVERY_FEE = 49

export default function CartPage() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    markdownSavings,
    discountAmount,
    totalDiscountSaved,
    cartTotalAfterDiscount,
    promoCode,
    applyPromoCode,
    updateCartQty,
    removeFromCart,
    moveCartItemToWishlist,
    clearCart,
    navigate,
  } = useStore()

  const [promoInput, setPromoInput] = useState(promoCode)

  const qualifiesFreeDelivery = cartTotalAfterDiscount >= FREE_DELIVERY_THRESHOLD
  const deliveryFee = cartItems.length === 0 ? 0 : qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotalAfterDiscount)
  const freeDeliveryProgress = Math.min(100, (cartTotalAfterDiscount / FREE_DELIVERY_THRESHOLD) * 100)
  const grandTotal = cartTotalAfterDiscount + deliveryFee

  const handleApplyPromo = (e) => {
    e.preventDefault()
    applyPromoCode(promoInput)
  }

  const handleQtyInputChange = (productId, variantName, maxStock, rawValue) => {
    if (rawValue === '') return
    const parsed = parseInt(rawValue, 10)
    if (Number.isNaN(parsed)) return
    const clamped = Math.max(1, Math.min(maxStock, parsed))
    updateCartQty(productId, variantName, clamped)
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#EDE4D3] text-[#006D77] flex items-center justify-center mx-auto">
          <ShoppingBag size={28} />
        </div>
        <h1 className="font-display text-3xl text-[#263238]">Your shopping cart is empty</h1>
        <p className="text-sm text-[#546E7A]">
          Explore handcrafted ceramics, warm brass lighting, and everyday essentials to fill your cart.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigate('/products')}
            className="h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
          >
            Browse Collection
          </button>
          <button
            onClick={() => navigate('/account?tab=wishlist')}
            className="h-11 px-6 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/40 text-[#263238] text-sm font-semibold transition-colors cursor-pointer"
          >
            View Wishlist
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">Shopping Bag</p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
            Your Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/products')}
            className="text-xs font-semibold text-[#006D77] hover:underline cursor-pointer"
          >
            Continue Shopping
          </button>
          <span className="text-[#DDD3C2]">•</span>
          <button
            onClick={clearCart}
            className="text-xs font-semibold text-[#78909C] hover:text-[#B24B3B] transition-colors cursor-pointer"
          >
            Clear Cart
          </button>
        </div>
      </div>

      {/* Free Delivery Progress Banner */}
      <div className="mb-6 bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-4 sm:px-6">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 text-sm text-[#263238]">
            <Truck size={17} className="text-[#006D77] shrink-0" />
            {qualifiesFreeDelivery ? (
              <span className="font-semibold text-[#006D77]">
                You&apos;ve unlocked FREE standard delivery (orders over {formatCurrency(FREE_DELIVERY_THRESHOLD)})!
              </span>
            ) : (
              <span>
                Add <strong className="text-[#006D77]">{formatCurrency(remainingForFreeDelivery)}</strong> more for{' '}
                <strong>FREE delivery</strong> (orders over {formatCurrency(FREE_DELIVERY_THRESHOLD)})
              </span>
            )}
          </div>
          <span className="text-xs font-bold text-[#006D77] tabular-nums shrink-0">
            {Math.round(freeDeliveryProgress)}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#EDE4D3] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#006D77] transition-all duration-300"
            style={{ width: `${freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cart Items Table / List */}
        <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 bg-[#EDE4D3]/60 border-b border-[#DDD3C2] text-xs font-bold uppercase tracking-wider text-[#546E7A]">
            <div className="col-span-5">Product</div>
            <div className="col-span-2 text-right">Unit Price</div>
            <div className="col-span-3 text-center">Quantity</div>
            <div className="col-span-2 text-right">Subtotal</div>
          </div>

          <div className="divide-y divide-[#EDE4D3]">
            {cartItems.map(({ product, variantName, quantity, lineTotal }) => {
              const hasMarkdown =
                product.compareAtPrice && product.compareAtPrice > product.price
              return (
                <div
                  key={`${product.id}-${variantName}`}
                  className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                >
                  {/* Product Info */}
                  <div className="md:col-span-5 flex items-start gap-4">
                    <img
                      src={assetUrl(product.image)}
                      alt={product.name}
                      onClick={() => navigate(`/product/${product.slug}`)}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-[#EDE4D3] border border-[#DDD3C2] shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <h2
                        onClick={() => navigate(`/product/${product.slug}`)}
                        className="text-base font-semibold text-[#263238] hover:text-[#006D77] cursor-pointer leading-snug"
                      >
                        {product.name}
                      </h2>
                      <p className="text-xs text-[#546E7A] mt-0.5">
                        Variant: <span className="font-medium text-[#263238]">{variantName}</span>
                      </p>
                      <p className="text-[11px] text-[#78909C] mt-0.5">
                        {product.stock <= 5
                          ? `Only ${product.stock} left in stock`
                          : 'In stock'}
                      </p>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3">
                        <button
                          type="button"
                          onClick={() => moveCartItemToWishlist(product.id, variantName)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006D77] hover:text-[#00555E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Heart size={13} />
                          Move to Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id, variantName)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#78909C] hover:text-[#B24B3B] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Unit Price */}
                  <div className="md:col-span-2 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-1">
                    <span className="md:hidden text-xs font-semibold text-[#546E7A]">Unit Price</span>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-[#263238] tabular-nums">
                        {formatCurrency(product.price)}
                      </span>
                      {hasMarkdown && (
                        <div className="text-xs text-[#78909C] line-through tabular-nums">
                          {formatCurrency(product.compareAtPrice)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="md:col-span-3 flex items-center justify-between md:justify-center">
                    <span className="md:hidden text-xs font-semibold text-[#546E7A]">Quantity</span>
                    <div className="inline-flex items-center rounded-xl border border-[#DDD3C2] bg-[#F5EFE6]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, variantName, quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center text-[#263238] hover:text-[#006D77] transition-colors cursor-pointer"
                        aria-label={`Decrease quantity of ${product.name}`}
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={product.stock}
                        value={quantity}
                        onChange={(e) =>
                          handleQtyInputChange(product.id, variantName, product.stock, e.target.value)
                        }
                        aria-label={`Quantity for ${product.name}`}
                        className="w-11 h-9 text-center bg-transparent text-sm font-semibold text-[#263238] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, variantName, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="w-9 h-9 flex items-center justify-center text-[#263238] hover:text-[#006D77] disabled:opacity-40 transition-colors cursor-pointer"
                        aria-label={`Increase quantity of ${product.name}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="md:col-span-2 flex items-center justify-between md:justify-end">
                    <span className="md:hidden text-xs font-semibold text-[#546E7A]">Subtotal</span>
                    <span className="text-base font-bold text-[#263238] tabular-nums">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-4 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-6 space-y-5 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-[#263238]">Order Summary</h2>

          {/* Promo Code Form */}
          <form onSubmit={handleApplyPromo} className="flex gap-2">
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
              type="submit"
              className="h-10 px-4 rounded-xl bg-[#FFFDF9] hover:bg-[#83C5BE]/40 border border-[#DDD3C2] text-xs font-semibold text-[#263238] transition-colors cursor-pointer"
            >
              Apply
            </button>
          </form>

          {/* Price Breakdown */}
          <div className="space-y-2.5 text-sm pt-3 border-t border-[#DDD3C2]">
            <div className="flex justify-between text-[#546E7A]">
              <span>Subtotal ({cartCount} items)</span>
              <span className="font-semibold text-[#263238] tabular-nums">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>

            {markdownSavings > 0 && (
              <div className="flex justify-between text-[#006D77]">
                <span>Product Markdown Savings</span>
                <span className="font-semibold tabular-nums">-{formatCurrency(markdownSavings)}</span>
              </div>
            )}

            {discountAmount > 0 && (
              <div className="flex justify-between text-[#006D77]">
                <span>Promo Discount ({promoCode})</span>
                <span className="font-semibold tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-[#546E7A]">
              <span>Delivery Fee</span>
              <span className="font-semibold text-[#263238] tabular-nums">
                {deliveryFee === 0 ? (
                  <span className="text-[#006D77]">Free</span>
                ) : (
                  formatCurrency(deliveryFee)
                )}
              </span>
            </div>

            {totalDiscountSaved > 0 && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#E6F2F1] text-[#006D77] text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles size={14} />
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
            type="button"
            onClick={() => navigate('/checkout')}
            className="w-full h-12 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            Proceed to Checkout
            <ArrowRight size={16} />
          </button>

          <p className="text-[11px] text-center text-[#546E7A]">
            Complimentary standard delivery on orders over {formatCurrency(FREE_DELIVERY_THRESHOLD)}.
          </p>
        </aside>
      </div>
    </div>
  )
}
