import { useState } from 'react'
import {
  ArrowRight,
  Award,
  Check,
  Leaf,
  RefreshCcw,
  ShieldCheck,
  Tag,
  Truck,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import RatingStars from '../components/RatingStars'
import { DELIVERY_BRANDS, PRODUCT_DELIVERY_FALLBACK } from '../data/seedData'
import { assetUrl, formatCurrency } from '../utils/format'

export default function HomePage() {
  const { products, categories, brands, navigate, promoCode, setPromoCode, addToast } = useStore()
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeDelivery, setActiveDelivery] = useState('all')

  const heroPrimary = products.find((p) => p.id === 'prod-1') || products[0]
  const heroLamp = products.find((p) => p.id === 'prod-4') || products[1]
  const heroTote = products.find((p) => p.id === 'prod-5') || products[2]

  const getDiscountPct = (p) =>
    p?.compareAtPrice && p.compareAtPrice > p.price
      ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
      : 0

  const saleItems = products.filter((p) => getDiscountPct(p) > 0)
  const maxDiscountPct = Math.max(15, ...saleItems.map(getDiscountPct))

  const handleApplyHeroPromo = () => {
    setPromoCode('AURA10')
    addToast('Promo code AURA10 applied — extra 10% off at checkout!')
  }

  const filteredSpotlight = products.filter((p) => {
    if (activeCategory === 'sale' && getDiscountPct(p) === 0) return false
    if (activeCategory !== 'all' && activeCategory !== 'sale') {
      const cat = categories.find((c) => c.id === p.categoryId)
      if (cat?.slug !== activeCategory) return false
    }
    if (activeDelivery !== 'all') {
      const carrier = p.deliveryBrand || PRODUCT_DELIVERY_FALLBACK[p.id] || 'Aura Express'
      if (carrier !== activeDelivery) return false
    }
    return true
  })

  return (
    <div className="space-y-16 sm:space-y-20 pb-4">
      {/* Editorial Hero */}
      <section className="relative bg-[#EDE4D3] border-b border-[#DDD3C2] overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#83C5BE]/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#006D77]/10 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-bold shadow-sm">
                <Tag size={13} className="text-[#83C5BE]" />
                Seasonal Sale — Up to {maxDiscountPct}% Off
                <span className="px-2 py-0.5 rounded-full bg-[#83C5BE] text-[#263238] text-[10px] font-bold">
                  {saleItems.length} Deals Live
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#263238]">
                Save up to{' '}
                <span className="text-[#006D77] italic font-normal">{maxDiscountPct}%</span> on calm
                objects for modern living.
              </h1>

              <p className="text-base sm:text-lg text-[#546E7A] leading-relaxed max-w-xl">
                Curated ceramics, woven organic throws, brass lighting, and full-grain leather carry
                are marked down now. Stack an extra <strong className="text-[#006D77]">10% off</strong>{' '}
                with code <strong className="text-[#263238]">AURA10</strong> at checkout.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => navigate('/products?sale=true')}
                  className="h-12 px-7 rounded-full bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center gap-2 shadow-md transition-all hover:shadow-lg cursor-pointer"
                >
                  Shop Sale Deals
                  <ArrowRight size={16} />
                </button>
                <button
                  onClick={handleApplyHeroPromo}
                  className="h-12 px-5 rounded-full bg-[#FFFDF9] hover:bg-[#83C5BE]/30 text-[#006D77] border border-[#006D77]/35 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {promoCode === 'AURA10' ? (
                    <>
                      <Check size={16} />
                      AURA10 Applied
                    </>
                  ) : (
                    <>
                      <Tag size={15} />
                      Apply Code: AURA10
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#546E7A]">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#DDD3C2] flex items-center justify-center text-[#006D77]">
                    <Award size={15} />
                  </span>
                  <span>
                    <strong className="text-[#263238] block">4.9 / 5 Rating</strong>
                    Verified buyers
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#DDD3C2] flex items-center justify-center text-[#006D77]">
                    <Leaf size={15} />
                  </span>
                  <span>
                    <strong className="text-[#263238] block">Mindful Craft</strong>
                    Natural materials
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Editorial Visual Collage */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-3.5 sm:gap-4 items-end">
              {heroPrimary && (
                <div
                  onClick={() => navigate(`/product/${heroPrimary.slug}`)}
                  className="col-span-7 group relative rounded-3xl overflow-hidden bg-[#FFFDF9] border border-[#DDD3C2] shadow-xl cursor-pointer aspect-[4/5]"
                >
                  <img
                    src={assetUrl(heroPrimary.image)}
                    alt={heroPrimary.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {getDiscountPct(heroPrimary) > 0 && (
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-bold shadow-md">
                      {getDiscountPct(heroPrimary)}% OFF
                    </span>
                  )}
                  <div className="absolute bottom-3 left-3 right-3 bg-[#FFFDF9]/92 backdrop-blur-sm rounded-2xl px-4 py-3 border border-[#DDD3C2]/80 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#006D77]">
                        Limited-Time Deal
                      </p>
                      <p className="font-display text-sm sm:text-base text-[#263238] truncate">
                        {heroPrimary.name}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-bold text-[#006D77] tabular-nums block leading-tight">
                        {formatCurrency(heroPrimary.price)}
                      </span>
                      {heroPrimary.compareAtPrice && (
                        <span className="text-[11px] text-[#78909C] line-through tabular-nums">
                          {formatCurrency(heroPrimary.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4">
                {heroLamp && (
                  <div
                    onClick={() => navigate(`/product/${heroLamp.slug}`)}
                    className="group relative rounded-3xl overflow-hidden bg-[#FFFDF9] border border-[#DDD3C2] shadow-lg cursor-pointer aspect-square"
                  >
                    <img
                      src={assetUrl(heroLamp.image)}
                      alt={heroLamp.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {getDiscountPct(heroLamp) > 0 && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-[10px] font-bold shadow">
                        {getDiscountPct(heroLamp)}% OFF
                      </span>
                    )}
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFDF9]/92 text-[11px] font-bold backdrop-blur-sm border border-[#DDD3C2]">
                      <span className="text-[#006D77] tabular-nums">
                        {formatCurrency(heroLamp.price)}
                      </span>
                      {heroLamp.compareAtPrice && (
                        <span className="text-[#78909C] line-through text-[10px] tabular-nums">
                          {formatCurrency(heroLamp.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {heroTote && (
                  <div
                    onClick={() => navigate(`/product/${heroTote.slug}`)}
                    className="group relative rounded-3xl overflow-hidden bg-[#FFFDF9] border border-[#DDD3C2] shadow-lg cursor-pointer aspect-square"
                  >
                    <img
                      src={assetUrl(heroTote.image)}
                      alt={heroTote.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {getDiscountPct(heroTote) > 0 && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-[10px] font-bold shadow">
                        {getDiscountPct(heroTote)}% OFF
                      </span>
                    )}
                    <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFDF9]/92 text-[11px] font-bold backdrop-blur-sm border border-[#DDD3C2]">
                      <span className="text-[#006D77] tabular-nums">
                        {formatCurrency(heroTote.price)}
                      </span>
                      {heroTote.compareAtPrice && (
                        <span className="text-[#78909C] line-through text-[10px] tabular-nums">
                          {formatCurrency(heroTote.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-5 sm:p-6 shadow-sm">
          {[
            {
              icon: Truck,
              title: 'Free Express Shipping',
              desc: 'Complimentary delivery on every order over $100.',
            },
            {
              icon: RefreshCcw,
              title: '30-Day Easy Returns',
              desc: 'Live with your pieces calmly—free exchanges & returns.',
            },
            {
              icon: ShieldCheck,
              title: '2-Year Craft Warranty',
              desc: 'Backed directly by our partner studios worldwide.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5 sm:justify-center">
              <div className="w-10 h-10 rounded-xl bg-[#E6F2F1] text-[#006D77] flex items-center justify-center shrink-0">
                <Icon size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#263238]">{title}</h3>
                <p className="text-xs text-[#546E7A] mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
              Curated Spaces
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
              Shop by Category
            </h2>
          </div>
          <button
            onClick={() => navigate('/products')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006D77] hover:text-[#00555E] cursor-pointer"
          >
            View all products
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length
            return (
              <button
                key={cat.id}
                onClick={() => navigate(`/products?category=${cat.slug}`)}
                className="group text-left bg-[#FFFDF9] rounded-2xl border border-[#DDD3C2] overflow-hidden hover:border-[#83C5BE] hover:shadow-lg transition-all duration-300 cursor-pointer"
              >
                <div className="aspect-[4/3] bg-[#EDE4D3] overflow-hidden">
                  <img
                    src={assetUrl(cat.image)}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg text-[#263238] group-hover:text-[#006D77] transition-colors truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#546E7A] mt-0.5">
                      {count} {count === 1 ? 'piece' : 'pieces'}
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-full bg-[#EDE4D3] group-hover:bg-[#006D77] text-[#263238] group-hover:text-[#FFFDF9] flex items-center justify-center transition-colors shrink-0">
                    <ArrowRight size={15} />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Featured Collection with Category & Delivery Brand Filter Controls */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
                Signature Selection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
                Featured Collection
              </h2>
            </div>
            <button
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006D77] hover:text-[#00555E] cursor-pointer"
            >
              Open full filterable catalog
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A] mr-1">
                Category:
              </span>
              <button
                onClick={() => setActiveCategory('all')}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === 'all'
                    ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#263238] hover:bg-[#83C5BE]/45 border border-[#DDD3C2]'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveCategory('sale')}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === 'sale'
                    ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#006D77] hover:bg-[#83C5BE]/45 border border-[#006D77]/30'
                }`}
              >
                On Sale ({saleItems.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    activeCategory === cat.slug
                      ? 'bg-[#006D77] text-[#FFFDF9] shadow-sm'
                      : 'bg-[#FFFDF9] text-[#263238] hover:bg-[#83C5BE]/45 border border-[#DDD3C2]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#546E7A] mr-1">
                <Truck size={12} className="text-[#006D77]" />
                Delivery Brand:
              </span>
              <select
                value={activeDelivery}
                onChange={(e) => setActiveDelivery(e.target.value)}
                aria-label="Filter by delivery brand"
                className="h-8 pl-3 pr-7 rounded-full bg-[#FFFDF9] border border-[#DDD3C2] text-xs font-semibold text-[#263238] focus:outline-none focus:border-[#006D77] cursor-pointer"
              >
                <option value="all">All Carriers</option>
                {DELIVERY_BRANDS.map((carrier) => (
                  <option key={carrier.id} value={carrier.name}>
                    {carrier.name} ({carrier.eta})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredSpotlight.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-2xl p-10 text-center space-y-3">
            <p className="font-display text-xl text-[#263238]">
              No pieces match this Category &amp; Delivery Brand combo
            </p>
            <button
              onClick={() => {
                setActiveCategory('all')
                setActiveDelivery('all')
              }}
              className="h-9 px-5 rounded-full bg-[#006D77] text-[#FFFDF9] text-xs font-semibold cursor-pointer"
            >
              Reset Spotlight Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSpotlight.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Deep Teal Editorial Split Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl overflow-hidden bg-[#006D77] text-[#FFFDF9] grid grid-cols-1 lg:grid-cols-12 shadow-xl">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
            <span className="inline-flex w-fit px-3 py-1 rounded-full bg-[#83C5BE]/20 text-[#83C5BE] text-[11px] font-bold uppercase tracking-widest border border-[#83C5BE]/30">
              Limited Offer
            </span>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight">
              Bring warmth home with <span className="text-[#83C5BE]">10% off</span> your first order.
            </h2>
            <p className="text-sm sm:text-base text-[#E6F2F1]/85 leading-relaxed max-w-md">
              Use code <strong className="text-[#FFFDF9] bg-[#00555E] px-2 py-0.5 rounded">AURA10</strong> at checkout to enjoy savings across ceramics, lighting, and everyday leather goods.
            </p>
            <div className="pt-2">
              <button
                onClick={() => navigate('/products')}
                className="h-12 px-7 rounded-full bg-[#FFFDF9] hover:bg-[#83C5BE] text-[#006D77] hover:text-[#263238] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                Explore the Catalog
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 bg-[#EDE4D3]">
            <img
              src={assetUrl('images/pour-over-carafe.jpg')}
              alt="Kyoto Glass Pour-Over Carafe"
              className="w-full h-full object-cover aspect-square lg:aspect-auto"
            />
            <img
              src={assetUrl('images/minimalist-watch.jpg')}
              alt="Meridian Teal Dial Watch"
              className="w-full h-full object-cover aspect-square lg:aspect-auto"
            />
          </div>
        </div>
      </section>

      {/* Partner Brands Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-7">
          <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
            Independent Makers
          </p>
          <h2 className="font-display text-2xl sm:text-3xl text-[#263238] mt-1">
            Studios We Partner With
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => navigate(`/products?brand=${brand.slug}`)}
              className="p-5 rounded-2xl bg-[#FFFDF9] border border-[#DDD3C2] hover:border-[#006D77] hover:shadow-md transition-all text-center group cursor-pointer"
            >
              <p className="font-display text-lg text-[#263238] group-hover:text-[#006D77] transition-colors">
                {brand.name}
              </p>
              <p className="text-[11px] text-[#78909C] mt-1">{brand.origin}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Verified Reviews Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#EDE4D3] border border-[#DDD3C2] rounded-3xl p-8 sm:p-10">
          <div className="text-center max-w-xl mx-auto mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
              Community Notes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#263238] mt-1">
              Loved in Calm Homes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote:
                  'The matte deep teal ceramic vase catches morning light beautifully. Packaging was completely plastic-free and arrived flawless.',
                author: 'Hannah K.',
                item: 'Cove Ribbed Ceramic Vase',
                rating: 5,
              },
              {
                quote:
                  'My Solis brass desk lamp completely softened my workspace. The rotary dimmer glow at dusk is pure serenity.',
                author: 'Marcus W.',
                item: 'Solis Dome Brass Desk Lamp',
                rating: 5,
              },
              {
                quote:
                  'The Siena leather tote actually stands upright on its own and fits my laptop and water bottle with room to spare.',
                author: 'Nadia B.',
                item: 'Siena Full-Grain Leather Tote',
                rating: 5,
              },
            ].map((rev) => (
              <div
                key={rev.author}
                className="bg-[#FFFDF9] rounded-2xl p-6 border border-[#DDD3C2] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <RatingStars rating={rev.rating} size={14} />
                  <p className="text-sm text-[#263238] leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                </div>
                <div className="pt-3 border-t border-[#EDE4D3]">
                  <p className="text-sm font-bold text-[#263238]">{rev.author}</p>
                  <p className="text-xs text-[#006D77]">{rev.item}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
