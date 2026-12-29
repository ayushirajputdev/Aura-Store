import { useEffect, useMemo, useState } from 'react'
import {
  Grid2x2,
  List,
  RotateCcw,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import { DELIVERY_BRANDS, PRODUCT_DELIVERY_FALLBACK } from '../data/seedData'
import { formatCurrency } from '../utils/format'

export default function ProductsPage() {
  const { products, categories, brands, route, navigate } = useStore()

  const maxCatalogPrice = useMemo(
    () => Math.max(250, Math.ceil(Math.max(...products.map((p) => p.price), 200) / 10) * 10),
    [products]
  )

  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedBrands, setSelectedBrands] = useState([])
  const [selectedDeliveryBrands, setSelectedDeliveryBrands] = useState([])
  const [priceCap, setPriceCap] = useState(maxCatalogPrice)
  const [minRating, setMinRating] = useState(0)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [onSaleOnly, setOnSaleOnly] = useState(false)
  const [sortBy, setSortBy] = useState('featured')
  const [layout, setLayout] = useState('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const searchQuery = (route.params.get('q') || '').trim()

  const getDeliveryBrand = (p) =>
    p.deliveryBrand || PRODUCT_DELIVERY_FALLBACK[p.id] || 'Aura Express'

  // Sync URL query params for category, brand, delivery brand, and sale
  useEffect(() => {
    const catSlug = route.params.get('category')
    const brandSlug = route.params.get('brand')
    const deliveryParam = route.params.get('delivery')
    const saleParam = route.params.get('sale')
    if (catSlug) {
      const cat = categories.find((c) => c.slug === catSlug)
      setSelectedCategories(cat ? [cat.id] : [])
    }
    if (brandSlug) {
      const brand = brands.find((b) => b.slug === brandSlug)
      setSelectedBrands(brand ? [brand.id] : [])
    }
    if (deliveryParam) {
      const found = DELIVERY_BRANDS.find(
        (d) => d.id === deliveryParam || d.name.toLowerCase() === deliveryParam.toLowerCase()
      )
      setSelectedDeliveryBrands(found ? [found.name] : [])
    }
    if (saleParam === 'true') {
      setOnSaleOnly(true)
    }
  }, [route.params, categories, brands])

  useEffect(() => {
    setPriceCap((prev) => (prev > maxCatalogPrice || prev === 250 ? maxCatalogPrice : prev))
  }, [maxCatalogPrice])

  const toggleItem = (list, setList, id) => {
    setList((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const clearFilters = () => {
    setSelectedCategories([])
    setSelectedBrands([])
    setSelectedDeliveryBrands([])
    setPriceCap(maxCatalogPrice)
    setMinRating(0)
    setInStockOnly(false)
    setOnSaleOnly(false)
    setSortBy('featured')
    if (
      searchQuery ||
      route.params.get('category') ||
      route.params.get('brand') ||
      route.params.get('delivery') ||
      route.params.get('sale')
    ) {
      navigate('/products')
    }
  }

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase()
    const list = products.filter((p) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.categoryId)) return false
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandId)) return false
      if (
        selectedDeliveryBrands.length > 0 &&
        !selectedDeliveryBrands.includes(getDeliveryBrand(p))
      ) {
        return false
      }
      if (p.price > priceCap) return false
      if (minRating > 0 && p.rating < minRating) return false
      if (inStockOnly && p.stock <= 0) return false
      if (onSaleOnly && !(p.compareAtPrice && p.compareAtPrice > p.price)) return false
      if (q) {
        const brandName = brands.find((b) => b.id === p.brandId)?.name.toLowerCase() || ''
        const catName = categories.find((c) => c.id === p.categoryId)?.name.toLowerCase() || ''
        const deliveryName = getDeliveryBrand(p).toLowerCase()
        const match =
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          (p.keywords || '').toLowerCase().includes(q) ||
          brandName.includes(q) ||
          catName.includes(q) ||
          deliveryName.includes(q)
        if (!match) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price
        case 'price-desc':
          return b.price - a.price
        case 'discount-desc': {
          const discA = a.compareAtPrice && a.compareAtPrice > a.price
            ? (a.compareAtPrice - a.price) / a.compareAtPrice
            : 0
          const discB = b.compareAtPrice && b.compareAtPrice > b.price
            ? (b.compareAtPrice - b.price) / b.compareAtPrice
            : 0
          return discB - discA
        }
        case 'rating':
          return b.rating - a.rating
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt)
        default:
          return Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount
      }
    })
  }, [
    products,
    brands,
    categories,
    selectedCategories,
    selectedBrands,
    selectedDeliveryBrands,
    priceCap,
    minRating,
    inStockOnly,
    onSaleOnly,
    searchQuery,
    sortBy,
  ])

  const activeFilterCount =
    selectedCategories.length +
    selectedBrands.length +
    selectedDeliveryBrands.length +
    (priceCap < maxCatalogPrice ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0) +
    (searchQuery ? 1 : 0)

  const sidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#DDD3C2]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-[#006D77]" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#263238]">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-[#006D77] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={12} />
            Reset
          </button>
        )}
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#546E7A] mb-3">
          Categories
        </h3>
        <div className="space-y-2">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length
            const checked = selectedCategories.includes(cat.id)
            return (
              <label
                key={cat.id}
                className="flex items-center justify-between gap-2 text-sm cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleItem(selectedCategories, setSelectedCategories, cat.id)
                    }
                    className="w-4 h-4 rounded accent-[#006D77] cursor-pointer"
                  />
                  <span
                    className={`transition-colors ${
                      checked
                        ? 'text-[#006D77] font-semibold'
                        : 'text-[#263238] group-hover:text-[#006D77]'
                    }`}
                  >
                    {cat.name}
                  </span>
                </span>
                <span className="text-xs text-[#78909C] tabular-nums">{count}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Delivery Brands */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#546E7A] mb-3 inline-flex items-center gap-1.5">
          <Truck size={13} className="text-[#006D77]" />
          Delivery Brands
        </h3>
        <div className="space-y-2">
          {DELIVERY_BRANDS.map((carrier) => {
            const count = products.filter((p) => getDeliveryBrand(p) === carrier.name).length
            const checked = selectedDeliveryBrands.includes(carrier.name)
            return (
              <label
                key={carrier.id}
                className="flex items-center justify-between gap-2 text-sm cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleItem(selectedDeliveryBrands, setSelectedDeliveryBrands, carrier.name)
                    }
                    className="w-4 h-4 rounded accent-[#006D77] cursor-pointer"
                  />
                  <span
                    className={`transition-colors ${
                      checked
                        ? 'text-[#006D77] font-semibold'
                        : 'text-[#263238] group-hover:text-[#006D77]'
                    }`}
                  >
                    {carrier.name}
                    <span className="block text-[10px] text-[#78909C] font-normal">
                      Est. {carrier.eta}
                    </span>
                  </span>
                </span>
                <span className="text-xs text-[#78909C] tabular-nums">{count}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#546E7A] mb-3">
          Maker Brands
        </h3>
        <div className="space-y-2">
          {brands.map((brand) => {
            const count = products.filter((p) => p.brandId === brand.id).length
            const checked = selectedBrands.includes(brand.id)
            return (
              <label
                key={brand.id}
                className="flex items-center justify-between gap-2 text-sm cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(selectedBrands, setSelectedBrands, brand.id)}
                    className="w-4 h-4 rounded accent-[#006D77] cursor-pointer"
                  />
                  <span
                    className={`transition-colors ${
                      checked
                        ? 'text-[#006D77] font-semibold'
                        : 'text-[#263238] group-hover:text-[#006D77]'
                    }`}
                  >
                    {brand.name}
                  </span>
                </span>
                <span className="text-xs text-[#78909C] tabular-nums">{count}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#546E7A]">
            Max Price
          </h3>
          <span className="text-sm font-bold text-[#006D77] tabular-nums">
            {formatCurrency(priceCap)}
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={maxCatalogPrice}
          step={5}
          value={priceCap}
          onChange={(e) => setPriceCap(Number(e.target.value))}
          className="aura-range w-full"
        />
        <div className="flex justify-between text-[11px] text-[#78909C] mt-1 tabular-nums">
          <span>$20</span>
          <span>{formatCurrency(maxCatalogPrice)}</span>
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#546E7A] mb-2.5">
          Minimum Rating
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {[0, 4.5, 4.8].map((val) => (
            <button
              key={val}
              onClick={() => setMinRating(val)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                minRating === val
                  ? 'bg-[#006D77] text-[#FFFDF9] border-[#006D77]'
                  : 'bg-[#FFFDF9] text-[#263238] border-[#DDD3C2] hover:border-[#83C5BE]'
              }`}
            >
              {val === 0 ? 'Any' : `${val}+ ★`}
            </button>
          ))}
        </div>
      </div>

      {/* Availability & Sale */}
      <div className="space-y-2 pt-2 border-t border-[#DDD3C2]">
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded accent-[#006D77] cursor-pointer"
          />
          <span>In stock only</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => setOnSaleOnly(e.target.checked)}
            className="w-4 h-4 rounded accent-[#006D77] cursor-pointer"
          />
          <span>On sale / special value</span>
        </label>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page Header */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#006D77]">
            Aura Catalog
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#263238] mt-1">
            {searchQuery ? `Results for “${searchQuery}”` : 'All Products'}
          </h1>
          <p className="text-sm text-[#546E7A] mt-1">
            Showing <strong className="text-[#263238]">{filteredProducts.length}</strong> of{' '}
            {products.length} curated pieces
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden h-10 px-4 rounded-xl bg-[#EDE4D3] text-[#263238] border border-[#DDD3C2] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal size={15} className="text-[#006D77]" />
            Filters
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#006D77] text-[#FFFDF9] text-[10px]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="h-10 pl-3.5 pr-8 rounded-xl bg-[#FFFDF9] border border-[#DDD3C2] text-sm font-medium text-[#263238] focus:outline-none focus:border-[#006D77] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount-desc">Biggest Discount</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <div className="hidden sm:inline-flex items-center p-1 rounded-xl bg-[#EDE4D3] border border-[#DDD3C2]">
            <button
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                layout === 'grid'
                  ? 'bg-[#FFFDF9] text-[#006D77] shadow-xs'
                  : 'text-[#546E7A] hover:text-[#263238]'
              }`}
            >
              <Grid2x2 size={16} />
            </button>
            <button
              onClick={() => setLayout('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                layout === 'list'
                  ? 'bg-[#FFFDF9] text-[#006D77] shadow-xs'
                  : 'text-[#546E7A] hover:text-[#263238]'
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Top Quick Filter Bar for Categories & Delivery Brands */}
      <div className="bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#546E7A] mr-1">
            Categories:
          </span>
          <button
            onClick={() => setSelectedCategories([])}
            className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategories.length === 0
                ? 'bg-[#006D77] text-[#FFFDF9]'
                : 'bg-[#FFFDF9] text-[#263238] border border-[#DDD3C2] hover:border-[#83C5BE]'
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const active = selectedCategories.includes(cat.id)
            return (
              <button
                key={cat.id}
                onClick={() => toggleItem(selectedCategories, setSelectedCategories, cat.id)}
                className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#006D77] text-[#FFFDF9]'
                    : 'bg-[#FFFDF9] text-[#263238] border border-[#DDD3C2] hover:border-[#83C5BE]'
                }`}
              >
                {cat.name}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#546E7A] mr-1">
            <Truck size={12} className="text-[#006D77]" />
            Delivery:
          </span>
          {DELIVERY_BRANDS.map((carrier) => {
            const active = selectedDeliveryBrands.includes(carrier.name)
            return (
              <button
                key={carrier.id}
                onClick={() =>
                  toggleItem(selectedDeliveryBrands, setSelectedDeliveryBrands, carrier.name)
                }
                className={`h-8 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#006D77] text-[#FFFDF9]'
                    : 'bg-[#FFFDF9] text-[#263238] border border-[#DDD3C2] hover:border-[#83C5BE]'
                }`}
              >
                {carrier.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {searchQuery && (
            <button
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-semibold cursor-pointer hover:bg-[#83C5BE]/40"
            >
              Search: &ldquo;{searchQuery}&rdquo; <X size={13} />
            </button>
          )}
          {selectedCategories.map((id) => (
            <button
              key={id}
              onClick={() => toggleItem(selectedCategories, setSelectedCategories, id)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-semibold cursor-pointer hover:bg-[#83C5BE]/40"
            >
              {categories.find((c) => c.id === id)?.name} <X size={13} />
            </button>
          ))}
          {selectedDeliveryBrands.map((name) => (
            <button
              key={name}
              onClick={() =>
                toggleItem(selectedDeliveryBrands, setSelectedDeliveryBrands, name)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-semibold cursor-pointer hover:bg-[#83C5BE]/40"
            >
              Delivery: {name} <X size={13} />
            </button>
          ))}
          {selectedBrands.map((id) => (
            <button
              key={id}
              onClick={() => toggleItem(selectedBrands, setSelectedBrands, id)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-semibold cursor-pointer hover:bg-[#83C5BE]/40"
            >
              {brands.find((b) => b.id === id)?.name} <X size={13} />
            </button>
          ))}
          {onSaleOnly && (
            <button
              onClick={() => setOnSaleOnly(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F2F1] text-[#006D77] text-xs font-semibold cursor-pointer"
            >
              On Sale <X size={13} />
            </button>
          )}
        </div>
      )}

      {/* Main Split: Beige Sidebar + Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-[#EDE4D3] border border-[#DDD3C2] rounded-2xl p-5 sticky top-28">
          {sidebarContent}
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-[#FFFDF9] border border-[#DDD3C2] rounded-3xl p-12 text-center">
              <h3 className="font-display text-2xl text-[#263238]">No matching pieces</h3>
              <p className="text-sm text-[#546E7A] mt-2">
                Try adjusting your filters or clearing your search query to view the full catalog.
              </p>
              <button
                onClick={clearFilters}
                className="mt-6 h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : layout === 'list' ? (
            <div className="flex flex-col gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} layout="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} layout="grid" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[75] lg:hidden flex">
          <div
            className="absolute inset-0 bg-[#263238]/45 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#EDE4D3] h-full p-6 overflow-y-auto shadow-2xl border-r border-[#DDD3C2]">
            <div className="flex items-center justify-between mb-5">
              <span className="font-display text-xl text-[#263238]">Filter Catalog</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#DDD3C2] cursor-pointer"
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>
            {sidebarContent}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full h-11 mt-6 rounded-xl bg-[#006D77] text-[#FFFDF9] text-sm font-semibold cursor-pointer"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
