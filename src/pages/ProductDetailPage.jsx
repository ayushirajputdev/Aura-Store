import { useEffect, useState } from 'react'
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import RatingStars from '../components/RatingStars'
import { PRODUCT_DELIVERY_FALLBACK } from '../data/seedData'
import { assetUrl, formatCurrency, formatDate } from '../utils/format'

export default function ProductDetailPage({ slug }) {
  const {
    products,
    getBrandById,
    getCategoryById,
    addToCart,
    toggleWishlist,
    isWishlisted,
    addProductReview,
    currentUser,
    navigate,
  } = useStore()

  const product = products.find((p) => p.slug === slug) || products[0]
  const brand = getBrandById(product?.brandId)
  const category = getCategoryById(product?.categoryId)

  const [selectedVariant, setSelectedVariant] = useState(product?.variants?.[0]?.name || 'Standard')
  const [qty, setQty] = useState(1)
  const [reviewForm, setReviewForm] = useState({
    author: currentUser?.name || '',
    rating: 5,
    title: '',
    comment: '',
  })

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants?.[0]?.name || 'Standard')
      setQty(1)
    }
  }, [product?.id])

  useEffect(() => {
    if (currentUser?.name) {
      setReviewForm((prev) => ({ ...prev, author: prev.author || currentUser.name }))
    }
  }, [currentUser])

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-[#263238]">Product not found</h1>
        <button
          onClick={() => navigate('/products')}
          className="mt-6 h-11 px-6 rounded-xl bg-[#006D77] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
        >
          Back to Catalog
        </button>
      </div>
    )
  }

  const wishlisted = isWishlisted(product.id)
  const deliveryBrand =
    product.deliveryBrand || PRODUCT_DELIVERY_FALLBACK[product.id] || 'Aura Express'
  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.price)
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0
  const sameCategoryProducts = products.filter(
    (p) => p.id !== product.id && p.categoryId === product.categoryId
  )
  const otherProducts = products
    .filter((p) => p.id !== product.id && p.categoryId !== product.categoryId)
    .slice(0, 3)

  const handleReviewSubmit = (e) => {
    e.preventDefault()
    if (!reviewForm.title.trim() || !reviewForm.comment.trim()) return
    addProductReview(product.id, reviewForm)
    setReviewForm({
      author: currentUser?.name || '',
      rating: 5,
      title: '',
      comment: '',
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#546E7A]" aria-label="Breadcrumb">
        <button onClick={() => navigate('/')} className="hover:text-[#006D77] cursor-pointer">
          Home
        </button>
        <ChevronRight size={13} />
        <button onClick={() => navigate('/products')} className="hover:text-[#006D77] cursor-pointer">
          Products
        </button>
        {category && (
          <>
            <ChevronRight size={13} />
            <button
              onClick={() => navigate(`/products?category=${category.slug}`)}
              className="hover:text-[#006D77] cursor-pointer"
            >
              {category.name}
            </button>
          </>
        )}
        <ChevronRight size={13} />
        <span className="text-[#263238] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#EDE4D3] border border-[#DDD3C2] aspect-square shadow-sm">
            <img
              src={assetUrl(product.image)}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discountPct > 0 && (
              <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-bold shadow-md">
                {discountPct}% OFF
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {brand && (
                <button
                  onClick={() => navigate(`/products?brand=${brand.slug}`)}
                  className="text-xs font-bold uppercase tracking-widest text-[#006D77] hover:underline cursor-pointer"
                >
                  {brand.name}
                </button>
              )}
              {product.badge && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#83C5BE]/35 text-[#006D77] text-[11px] font-bold">
                  {product.badge}
                </span>
              )}
              <span className="text-xs text-[#78909C] ml-auto">SKU: {product.sku}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl text-[#263238] leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-3">
              <RatingStars rating={product.rating} count={product.reviewCount} size={16} />
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  product.stock > 5
                    ? 'bg-[#E6F2F1] text-[#006D77]'
                    : product.stock > 0
                      ? 'bg-[#FDF6E7] text-[#9A6B16]'
                      : 'bg-[#FDF2F0] text-[#A43E2D]'
                }`}
              >
                {product.stock > 5
                  ? `In Stock (${product.stock} available)`
                  : product.stock > 0
                    ? `Low Stock — only ${product.stock} left`
                    : 'Out of Stock'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <span
                className={`text-3xl font-bold tabular-nums ${
                  hasDiscount ? 'text-[#006D77]' : 'text-[#263238]'
                }`}
              >
                {formatCurrency(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-[#78909C] line-through tabular-nums">
                    {formatCurrency(product.compareAtPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-bold">
                    {discountPct}% OFF · Save {formatCurrency(product.compareAtPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EDE4D3]/75 text-xs font-medium text-[#263238]">
              <Truck size={14} className="text-[#006D77]" />
              Ships via <strong className="text-[#006D77]">{deliveryBrand}</strong>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#546E7A] leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#546E7A] mb-2.5">
                Finish: <span className="text-[#263238] normal-case">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariant === v.name
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v.name)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                        active
                          ? 'border-[#006D77] bg-[#E6F2F1] text-[#006D77] shadow-xs'
                          : 'border-[#DDD3C2] bg-[#FFFDF9] text-[#263238] hover:border-[#83C5BE]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-[#263238]/20"
                        style={{ backgroundColor: v.color }}
                      />
                      {v.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Add to Cart Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center h-12 rounded-xl border border-[#DDD3C2] bg-[#FFFDF9]">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-full flex items-center justify-center hover:text-[#006D77] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span className="w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="w-10 h-full flex items-center justify-center hover:text-[#006D77] cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              onClick={() => addToCart(product.id, qty, selectedVariant)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[180px] h-12 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] disabled:bg-[#B0BEC5] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
            >
              <ShoppingBag size={17} />
              Add to Cart — {formatCurrency(product.price * qty)}
            </button>

            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#E6F2F1] border-[#006D77] text-[#006D77]'
                  : 'bg-[#FFFDF9] border-[#DDD3C2] text-[#546E7A] hover:border-[#006D77]'
              }`}
            >
              <Heart size={19} className={wishlisted ? 'fill-[#006D77]' : ''} />
            </button>
          </div>

          {/* Highlights */}
          {product.highlights?.length > 0 && (
            <div className="bg-[#EDE4D3]/60 border border-[#DDD3C2] rounded-2xl p-5 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
                Craft Highlights
              </h2>
              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[#263238]">
                    <Check size={16} className="text-[#006D77] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specs */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl overflow-hidden">
              <div className="px-5 py-3 bg-[#EDE4D3]/50 border-b border-[#DDD3C2]">
                <h2 className="text-xs font-bold uppercase tracking-widest text-[#546E7A]">
                  Specifications
                </h2>
              </div>
              <dl className="divide-y divide-[#EDE4D3] text-sm">
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="px-5 py-2.5 flex justify-between gap-4">
                    <dt className="text-[#546E7A] font-medium">{key}</dt>
                    <dd className="text-[#263238] font-semibold text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Trust Micro Bar */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              { icon: Truck, label: 'Free shipping ₹500+' },
              { icon: RefreshCcw, label: '30-day returns' },
              { icon: ShieldCheck, label: '2-year warranty' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center gap-1.5 p-3 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2]/80"
              >
                <Icon size={17} className="text-[#006D77]" />
                <span className="text-[11px] font-medium text-[#546E7A]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#DDD3C2]">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
              Customer Feedback
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#263238] mt-1">
              Reviews ({product.reviews?.length || 0})
            </h2>
          </div>

          {(product.reviews || []).length === 0 ? (
            <p className="text-sm text-[#546E7A]">Be the first to leave a review for this piece.</p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <RatingStars rating={rev.rating} size={14} />
                    <span className="text-xs text-[#78909C]">{formatDate(rev.date)}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#263238]">{rev.title}</h3>
                  <p className="text-sm text-[#546E7A] leading-relaxed">{rev.comment}</p>
                  <p className="text-xs font-semibold text-[#006D77] pt-1">{rev.author}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          {!currentUser ? (
            <div className="bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-6 space-y-3 sticky top-28">
              <h3 className="font-display text-xl text-[#263238]">Write a Review</h3>
              <p className="text-sm text-[#546E7A]">
                Please sign in to leave a 1–5 star rating and review for this product.
              </p>
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: 'login' })}
                className="w-full h-11 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Sign In to Review
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-6 space-y-4 sticky top-28"
            >
              <h3 className="font-display text-xl text-[#263238]">Write a Review</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#546E7A] mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={reviewForm.author}
                    onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                    placeholder="Maya Lin"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                  />
                </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                      className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        reviewForm.rating >= n
                          ? 'bg-[#006D77] text-[#FFFDF9]'
                          : 'bg-[#FFFDF9] text-[#78909C] border border-[#DDD3C2]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Headline</label>
                <input
                  type="text"
                  required
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                  placeholder="Calm, timeless craft"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#546E7A] mb-1">Your Thoughts</label>
                <textarea
                  required
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share how this piece fits into your space..."
                  className="w-full p-3.5 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm focus:outline-none focus:border-[#006D77] resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
            >
              Submit Review
            </button>
          </form>
          )}
        </div>
      </section>

      {/* Related Products (Same Category) */}
      <section className="pt-6 border-t border-[#DDD3C2] space-y-10">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
                Same Category
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#263238] mt-1">
                Related in {category?.name || 'This Collection'}
              </h2>
            </div>
            {category && (
              <button
                onClick={() => navigate(`/products?category=${category.slug}`)}
                className="text-sm font-semibold text-[#006D77] hover:underline cursor-pointer"
              >
                View all {category.name}
              </button>
            )}
          </div>

          {sameCategoryProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sameCategoryProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <div className="bg-[#EDE4D3]/60 border border-[#DDD3C2] rounded-2xl p-6 text-sm text-[#546E7A]">
              This is currently our signature piece in <strong className="text-[#263238]">{category?.name}</strong>. Explore complementary pieces from our other collections below.
            </div>
          )}
        </div>

        {sameCategoryProducts.length < 3 && otherProducts.length > 0 && (
          <div>
            <h3 className="font-display text-xl sm:text-2xl text-[#263238] mb-5">
              More From Aura Store
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
