import { useState } from 'react'
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency } from '../utils/format'

export default function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    cartCount,
    cartSubtotal,
    discountAmount,
    cartTotalAfterDiscount,
    promoCode,
    applyPromoCode,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore()

  const [codeInput, setCodeInput] = useState(promoCode)

  if (!cartOpen) return null

  const freeShipThreshold = 500
  const remainingForFreeShip = Math.max(0, freeShipThreshold - cartTotalAfterDiscount)
  const freeShipProgress = Math.min(100, (cartTotalAfterDiscount / freeShipThreshold) * 100)

  const handleApplyPromo = (e) => {
    e.preventDefault()
    applyPromoCode(codeInput)
  }

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div
        className="absolute inset-0 bg-[#263238]/45 backdrop-blur-[2px]"
        onClick={() => setCartOpen(false)}
      />

      <aside
        className="relative w-full max-w-md bg-[#FFFDF9] text-[#263238] h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-[#DDD3C2]"
        role="dialog"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#006D77] text-[#FFFDF9]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={20} className="text-[#83C5BE]" />
            <h2 className="font-display text-xl">Your Cart</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#83C5BE] text-[#263238] text-xs font-bold">
              {cartCount}
            </span>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#00555E] transition-colors cursor-pointer"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free shipping bar */}
        {cartItems.length > 0 && (
          <div className="px-6 py-3 bg-[#EDE4D3]/70 border-b border-[#DDD3C2]">
            <p className="text-xs font-medium text-[#263238] mb-1.5">
              {remainingForFreeShip > 0 ? (
                <>
                  Add <strong className="text-[#006D77]">{formatCurrency(remainingForFreeShip)}</strong> more for complimentary shipping
                </>
              ) : (
                <span className="text-[#006D77] font-semibold">
                  You&apos;ve unlocked complimentary standard shipping!
                </span>
              )}
            </p>
            <div className="w-full h-1.5 rounded-full bg-[#DDD3C2] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#006D77] transition-all duration-300"
                style={{ width: `${freeShipProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#EDE4D3] flex items-center justify-center text-[#006D77] mb-4">
                <ShoppingBag size={28} />
              </div>
              <h3 className="font-display text-xl text-[#263238]">Your cart is quiet</h3>
              <p className="text-sm text-[#546E7A] mt-1.5 max-w-xs">
                Explore handcrafted ceramics, warm brass lighting, and everyday essentials.
              </p>
              <button
                onClick={() => {
                  setCartOpen(false)
                  navigate('/products')
                }}
                className="mt-6 h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            cartItems.map(({ product, variantName, quantity, lineTotal }) => (
              <div
                key={`${product.id}-${variantName}`}
                className="flex gap-3.5 pb-4 border-b border-[#EDE4D3] last:border-0"
              >
                <img
                  src={assetUrl(product.image)}
                  alt={product.name}
                  onClick={() => {
                    setCartOpen(false)
                    navigate(`/product/${product.slug}`)
                  }}
                  className="w-20 h-20 rounded-xl object-cover bg-[#EDE4D3] shrink-0 cursor-pointer border border-[#DDD3C2]/60"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4
                        onClick={() => {
                          setCartOpen(false)
                          navigate(`/product/${product.slug}`)
                        }}
                        className="text-sm font-semibold text-[#263238] hover:text-[#006D77] cursor-pointer truncate"
                      >
                        {product.name}
                      </h4>
                      <button
                        onClick={() => removeFromCart(product.id, variantName)}
                        className="text-[#78909C] hover:text-[#B24B3B] p-0.5 transition-colors cursor-pointer shrink-0"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="text-xs text-[#546E7A] mt-0.5">{variantName}</p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center rounded-lg border border-[#DDD3C2] bg-[#F5EFE6]">
                      <button
                        onClick={() => updateCartQty(product.id, variantName, quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-[#263238] hover:text-[#006D77] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCartQty(product.id, variantName, quantity + 1)}
                        disabled={quantity >= product.stock}
                        className="w-7 h-7 flex items-center justify-center text-[#263238] hover:text-[#006D77] disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#263238] tabular-nums">
                      {formatCurrency(lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-[#F5EFE6] border-t border-[#DDD3C2] space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#546E7A]" />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (AURA10)"
                  className="w-full h-9 pl-8 pr-3 rounded-lg bg-[#FFFDF9] border border-[#DDD3C2] text-xs uppercase text-[#263238] placeholder:normal-case placeholder-[#78909C] focus:outline-none focus:border-[#006D77]"
                />
              </div>
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg bg-[#EDE4D3] hover:bg-[#83C5BE] text-[#263238] text-xs font-semibold transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#546E7A]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#263238]">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#006D77]">
                  <span>Discount ({promoCode})</span>
                  <span className="tabular-nums font-semibold">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#546E7A]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {remainingForFreeShip === 0 ? 'Free' : 'Calculated at checkout'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DDD3C2] text-base font-bold text-[#263238]">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(cartTotalAfterDiscount)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  setCartOpen(false)
                  navigate('/cart')
                }}
                className="w-full h-10 rounded-xl bg-[#EDE4D3] hover:bg-[#83C5BE]/40 text-[#263238] text-xs font-semibold transition-colors cursor-pointer"
              >
                View Full Cart
              </button>
              <button
                onClick={() => {
                  setCartOpen(false)
                  navigate('/checkout')
                }}
                className="w-full h-12 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
