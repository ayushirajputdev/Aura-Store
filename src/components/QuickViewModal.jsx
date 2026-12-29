import { useEffect, useState } from 'react'
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Truck, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { PRODUCT_DELIVERY_FALLBACK } from '../data/seedData'
import { assetUrl, formatCurrency } from '../utils/format'
import RatingStars from './RatingStars'

export default function QuickViewModal() {
  const {
    products,
    quickViewProduct,
    setQuickViewProductId,
    getBrandById,
    getCategoryById,
    addToCart,
    toggleWishlist,
    isWishlisted,
    navigate,
  } = useStore()

  const [selectedVariant, setSelectedVariant] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariant(quickViewProduct.variants?.[0]?.name || 'Standard')
      setQty(1)
    }
  }, [quickViewProduct])

  if (!quickViewProduct) return null

  const brand = getBrandById(quickViewProduct.brandId)
  const category = getCategoryById(quickViewProduct.categoryId)
  const deliveryBrand =
    quickViewProduct.deliveryBrand ||
    PRODUCT_DELIVERY_FALLBACK[quickViewProduct.id] ||
    'Aura Express'
  const wishlisted = isWishlisted(quickViewProduct.id)
  const hasDiscount = Boolean(
    quickViewProduct.compareAtPrice && quickViewProduct.compareAtPrice > quickViewProduct.price
  )
  const discountPct = hasDiscount
    ? Math.round(
        ((quickViewProduct.compareAtPrice - quickViewProduct.price) /
          quickViewProduct.compareAtPrice) *
          100
      )
    : 0

  const sameCategoryRelated = products.filter(
    (p) => p.id !== quickViewProduct.id && p.categoryId === quickViewProduct.categoryId
  )

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#263238]/50 backdrop-blur-[2px]"
        onClick={() => setQuickViewProductId(null)}
      />

      <div
        className="relative w-full max-w-3xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#DDD3C2] overflow-hidden grid grid-cols-1 md:grid-cols-2 animate-fade-in-up max-h-[92vh]"
        role="dialog"
        aria-label={quickViewProduct.name}
      >
        <button
          onClick={() => setQuickViewProductId(null)}
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-[#FFFDF9]/90 hover:bg-[#006D77] text-[#263238] hover:text-[#FFFDF9] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="relative bg-[#EDE4D3] aspect-square md:aspect-auto overflow-hidden">
          <img
            src={assetUrl(quickViewProduct.image)}
            alt={quickViewProduct.name}
            className="w-full h-full object-cover"
          />
          {discountPct > 0 && (
            <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-bold shadow-sm">
              {discountPct}% OFF
            </span>
          )}
        </div>

        <div className="p-6 sm:p-7 flex flex-col overflow-y-auto">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#EDE4D3] text-[#006D77] text-[10px] font-bold uppercase tracking-wider">
              {category?.name}
            </span>
            <span className="text-[11px] font-medium text-[#78909C]">{brand?.name}</span>
          </div>

          <h2 className="font-display text-2xl sm:text-[26px] text-[#263238] mt-1.5 leading-tight">
            {quickViewProduct.name}
          </h2>

          <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
            <RatingStars rating={quickViewProduct.rating} count={quickViewProduct.reviewCount} />
            <span
              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                quickViewProduct.stock > 5
                  ? 'bg-[#E6F2F1] text-[#006D77]'
                  : quickViewProduct.stock > 0
                    ? 'bg-[#FDF6E7] text-[#9A6B16]'
                    : 'bg-[#FDF2F0] text-[#A43E2D]'
              }`}
            >
              {quickViewProduct.stock > 5
                ? `In Stock (${quickViewProduct.stock})`
                : quickViewProduct.stock > 0
                  ? `Low Stock (${quickViewProduct.stock} left)`
                  : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-2.5 mt-4">
            <span
              className={`text-2xl font-bold tabular-nums ${
                hasDiscount ? 'text-[#006D77]' : 'text-[#263238]'
              }`}
            >
              {formatCurrency(quickViewProduct.price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-[#78909C] line-through tabular-nums">
                {formatCurrency(quickViewProduct.compareAtPrice)}
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-[#546E7A]">
              <Truck size={12} className="text-[#006D77]" />
              {deliveryBrand}
            </span>
          </div>

          <p className="text-sm text-[#546E7A] mt-3 leading-relaxed">
            {quickViewProduct.description || quickViewProduct.shortDescription}
          </p>

          {quickViewProduct.variants?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-[#546E7A] mb-2">
                Finish: <span className="text-[#263238]">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {quickViewProduct.variants.map((v) => {
                  const active = selectedVariant === v.name
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                        active
                          ? 'border-[#006D77] bg-[#E6F2F1] text-[#006D77]'
                          : 'border-[#DDD3C2] text-[#263238] hover:border-[#83C5BE]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#263238]/20"
                        style={{ backgroundColor: v.color }}
                      />
                      {v.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-5 flex items-center gap-2.5">
            <div className="inline-flex items-center h-11 rounded-xl border border-[#DDD3C2] bg-[#F5EFE6]">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-full flex items-center justify-center hover:text-[#006D77] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(quickViewProduct.stock || 1, q + 1))}
                className="w-9 h-full flex items-center justify-center hover:text-[#006D77] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={() => {
                addToCart(quickViewProduct.id, qty, selectedVariant)
                setQuickViewProductId(null)
              }}
              disabled={quickViewProduct.stock <= 0}
              className="flex-1 h-11 rounded-xl bg-[#006D77] hover:bg-[#00555E] disabled:bg-[#B0BEC5] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag size={16} />
              Add to Cart
            </button>

            <button
              onClick={() => toggleWishlist(quickViewProduct.id)}
              className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#006D77] border-[#006D77] text-[#FFFDF9]'
                  : 'border-[#DDD3C2] text-[#546E7A] hover:border-[#006D77]'
              }`}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart size={18} className={wishlisted ? 'fill-current' : ''} />
            </button>
          </div>

          {sameCategoryRelated.length > 0 && (
            <div className="mt-5 pt-4 border-t border-[#EDE4D3]">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#546E7A] mb-2.5">
                More in {category?.name}
              </p>
              <div className="flex gap-2.5 overflow-x-auto">
                {sameCategoryRelated.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => setQuickViewProductId(rel.id)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F5EFE6] hover:bg-[#E6F2F1] border border-[#DDD3C2] text-left transition-colors cursor-pointer shrink-0"
                  >
                    <img
                      src={assetUrl(rel.image)}
                      alt={rel.name}
                      className="w-11 h-11 rounded-lg object-cover bg-[#EDE4D3]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#263238] truncate max-w-[130px]">
                        {rel.name}
                      </p>
                      <p className="text-xs font-bold text-[#006D77] tabular-nums">
                        {formatCurrency(rel.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              const slug = quickViewProduct.slug
              setQuickViewProductId(null)
              navigate(`/product/${slug}`)
            }}
            className="mt-4 pt-3 border-t border-[#EDE4D3] inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-[#006D77] hover:text-[#00555E] transition-colors cursor-pointer"
          >
            Open full product page &amp; reviews
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
