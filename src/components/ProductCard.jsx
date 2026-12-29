import { Eye, Heart, ShoppingBag, Truck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { PRODUCT_DELIVERY_FALLBACK } from '../data/seedData'
import { assetUrl, formatCurrency } from '../utils/format'
import RatingStars from './RatingStars'

export default function ProductCard({ product, layout = 'grid' }) {
  const {
    getBrandById,
    getCategoryById,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setQuickViewProductId,
    navigate,
  } = useStore()

  const brand = getBrandById(product.brandId)
  const category = getCategoryById(product.categoryId)
  const deliveryBrand =
    product.deliveryBrand || PRODUCT_DELIVERY_FALLBACK[product.id] || 'Aura Express'
  const wishlisted = isWishlisted(product.id)
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price)
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0

  const badgeStyle = (badge) => {
    switch (badge) {
      case 'Bestseller':
        return 'bg-[#006D77] text-[#FFFDF9]'
      case 'New':
        return 'bg-[#83C5BE] text-[#263238]'
      case 'Sale':
        return 'bg-[#263238] text-[#FFFDF9]'
      default:
        return 'bg-[#EDE4D3] text-[#263238]'
    }
  }

  if (layout === 'list') {
    return (
      <article className="group bg-[#FFFDF9] rounded-2xl border border-[#DDD3C2] overflow-hidden flex flex-col sm:flex-row hover:border-[#83C5BE] hover:shadow-md transition-all duration-300">
        <div
          onClick={() => navigate(`/product/${product.slug}`)}
          className="relative sm:w-56 md:w-64 aspect-square sm:aspect-auto shrink-0 bg-[#EDE4D3] overflow-hidden cursor-pointer"
        >
          <img
            src={assetUrl(product.image)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 pointer-events-none">
            {discountPct > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-[#006D77] text-[#FFFDF9] shadow-sm">
                {discountPct}% OFF
              </span>
            )}
            {product.badge && product.badge !== 'Sale' && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide shadow-sm ${badgeStyle(product.badge)}`}
              >
                {product.badge}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE4D3] text-[#006D77] text-[10px] font-bold uppercase tracking-wider">
                    {category?.name || 'Collection'}
                  </span>
                  <span className="text-[11px] font-medium text-[#78909C]">{brand?.name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#546E7A]">
                    <Truck size={11} className="text-[#006D77]" />
                    {deliveryBrand}
                  </span>
                </div>
                <h3
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="font-display text-xl text-[#263238] mt-1.5 hover:text-[#006D77] transition-colors cursor-pointer"
                >
                  {product.name}
                </h3>
              </div>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-2 rounded-full border transition-colors cursor-pointer shrink-0 ${
                  wishlisted
                    ? 'bg-[#006D77] border-[#006D77] text-[#FFFDF9]'
                    : 'border-[#DDD3C2] text-[#546E7A] hover:border-[#006D77] hover:text-[#006D77]'
                }`}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart size={17} className={wishlisted ? 'fill-current' : ''} />
              </button>
            </div>

            <RatingStars rating={product.rating} count={product.reviewCount} className="mt-2" />
            <p className="text-sm text-[#546E7A] mt-3 leading-relaxed">{product.shortDescription}</p>

            {product.variants?.length > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-[#78909C]">Finishes:</span>
                {product.variants.map((v) => (
                  <span
                    key={v.id}
                    title={v.name}
                    className="w-4 h-4 rounded-full border border-[#263238]/15 shadow-xs"
                    style={{ backgroundColor: v.color }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDE4D3]">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-xl font-bold tabular-nums ${
                  hasDiscount ? 'text-[#006D77]' : 'text-[#263238]'
                }`}
              >
                {formatCurrency(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#78909C] line-through tabular-nums">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-[11px] font-bold text-[#006D77] bg-[#E6F2F1] px-2 py-0.5 rounded-full">
                  {discountPct}% OFF
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate(`/product/${product.slug}`)}
                className="h-10 px-4 rounded-xl border border-[#DDD3C2] text-[#263238] hover:border-[#006D77] hover:text-[#006D77] text-sm font-semibold transition-colors cursor-pointer"
              >
                View More
              </button>
              <button
                onClick={() => addToCart(product.id, 1)}
                disabled={product.stock <= 0}
                className="h-10 px-4 rounded-xl bg-[#006D77] hover:bg-[#00555E] disabled:bg-[#B0BEC5] text-[#FFFDF9] text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingBag size={15} />
                {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group bg-[#FFFDF9] rounded-2xl border border-[#DDD3C2] overflow-hidden flex flex-col hover:border-[#83C5BE] hover:shadow-lg transition-all duration-300">
      <div className="relative aspect-square bg-[#EDE4D3] overflow-hidden">
        <img
          src={assetUrl(product.image)}
          alt={product.name}
          loading="lazy"
          onClick={() => navigate(`/product/${product.slug}`)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
        />

        {/* Badges: % OFF always shown on sale items */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 pointer-events-none">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-[#006D77] text-[#FFFDF9] shadow-sm">
              {discountPct}% OFF
            </span>
          )}
          {product.badge && product.badge !== 'Sale' && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide shadow-sm ${badgeStyle(product.badge)}`}
            >
              {product.badge}
            </span>
          )}
        </div>

        {/* Floating actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm transition-all cursor-pointer ${
              wishlisted
                ? 'bg-[#006D77] text-[#FFFDF9]'
                : 'bg-[#FFFDF9]/90 text-[#263238] hover:bg-[#83C5BE] hover:text-[#263238]'
            }`}
          >
            <Heart size={16} className={wishlisted ? 'fill-current' : ''} />
          </button>
          <button
            onClick={() => setQuickViewProductId(product.id)}
            aria-label={`Quick view ${product.name}`}
            title="Quick view"
            className="w-9 h-9 rounded-full bg-[#FFFDF9]/90 text-[#263238] hover:bg-[#006D77] hover:text-[#FFFDF9] flex items-center justify-center shadow-sm backdrop-blur-sm transition-all opacity-95 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <Eye size={16} />
          </button>
        </div>

        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-[#263238]/35 flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-[#FFFDF9] text-[#263238] text-xs font-bold uppercase tracking-wider shadow">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="px-2 py-0.5 rounded-full bg-[#EDE4D3] text-[#006D77] text-[10px] font-bold uppercase tracking-wider truncate">
            {category?.name || 'Collection'}
          </span>
          <RatingStars rating={product.rating} count={product.reviewCount} size={12} />
        </div>

        <h3
          onClick={() => navigate(`/product/${product.slug}`)}
          className="font-display text-[17px] leading-snug text-[#263238] hover:text-[#006D77] transition-colors cursor-pointer line-clamp-1"
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-2 mt-1 text-[11px] text-[#78909C]">
          <span className="truncate">{brand?.name || 'Aura'}</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1 shrink-0 text-[#546E7A]">
            <Truck size={11} className="text-[#006D77]" />
            {deliveryBrand}
          </span>
        </div>

        <div className="flex items-baseline gap-2 mt-3">
          <span
            className={`text-lg font-bold tabular-nums ${
              hasDiscount ? 'text-[#006D77]' : 'text-[#263238]'
            }`}
          >
            {formatCurrency(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#78909C] line-through tabular-nums">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4 grid grid-cols-2 gap-2 border-t border-[#EDE4D3]/80">
          <button
            onClick={() => navigate(`/product/${product.slug}`)}
            className="h-9 px-2.5 rounded-xl border border-[#DDD3C2] bg-[#F5EFE6]/70 hover:border-[#006D77] hover:text-[#006D77] text-[#263238] text-xs font-semibold transition-colors cursor-pointer"
          >
            View More
          </button>
          <button
            onClick={() => addToCart(product.id, 1)}
            disabled={product.stock <= 0}
            className="h-9 px-2.5 rounded-xl bg-[#006D77] hover:bg-[#00555E] disabled:bg-[#B0BEC5] text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ShoppingBag size={13} />
            {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  )
}
