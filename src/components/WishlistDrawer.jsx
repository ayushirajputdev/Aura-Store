import { Heart, ShoppingBag, Trash2, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { assetUrl, formatCurrency } from '../utils/format'

export default function WishlistDrawer() {
  const {
    wishlistOpen,
    setWishlistOpen,
    wishlistProducts,
    toggleWishlist,
    moveWishlistToCart,
    addToCart,
    getBrandById,
    navigate,
  } = useStore()

  if (!wishlistOpen) return null

  const handleMoveAll = () => {
    wishlistProducts.forEach((p) => {
      if (p.stock > 0) addToCart(p.id, 1)
    })
    setWishlistOpen(false)
  }

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div
        className="absolute inset-0 bg-[#263238]/45 backdrop-blur-[2px]"
        onClick={() => setWishlistOpen(false)}
      />

      <aside
        className="relative w-full max-w-md bg-[#FFFDF9] text-[#263238] h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-[#DDD3C2]"
        role="dialog"
        aria-label="Wishlist"
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#006D77] text-[#FFFDF9]">
          <div className="flex items-center gap-2.5">
            <Heart size={20} className="text-[#83C5BE] fill-[#83C5BE]" />
            <h2 className="font-display text-xl">Saved Wishlist</h2>
            <span className="px-2 py-0.5 rounded-full bg-[#83C5BE] text-[#263238] text-xs font-bold">
              {wishlistProducts.length}
            </span>
          </div>
          <button
            onClick={() => setWishlistOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#00555E] transition-colors cursor-pointer"
            aria-label="Close wishlist"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {wishlistProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#EDE4D3] flex items-center justify-center text-[#006D77] mb-4">
                <Heart size={28} />
              </div>
              <h3 className="font-display text-xl text-[#263238]">Nothing saved yet</h3>
              <p className="text-sm text-[#546E7A] mt-1.5 max-w-xs">
                Tap the heart icon on any piece to keep a calm shortlist for later.
              </p>
              <button
                onClick={() => {
                  setWishlistOpen(false)
                  navigate('/products')
                }}
                className="mt-6 h-11 px-6 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold transition-colors cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          ) : (
            wishlistProducts.map((product) => (
              <div
                key={product.id}
                className="flex gap-3.5 pb-4 border-b border-[#EDE4D3] last:border-0"
              >
                <img
                  src={assetUrl(product.image)}
                  alt={product.name}
                  onClick={() => {
                    setWishlistOpen(false)
                    navigate(`/product/${product.slug}`)
                  }}
                  className="w-20 h-20 rounded-xl object-cover bg-[#EDE4D3] shrink-0 cursor-pointer border border-[#DDD3C2]/60"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-[#006D77]">
                          {getBrandById(product.brandId)?.name}
                        </p>
                        <h4
                          onClick={() => {
                            setWishlistOpen(false)
                            navigate(`/product/${product.slug}`)
                          }}
                          className="text-sm font-semibold text-[#263238] hover:text-[#006D77] cursor-pointer truncate"
                        >
                          {product.name}
                        </h4>
                      </div>
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="text-[#78909C] hover:text-[#B24B3B] p-0.5 transition-colors cursor-pointer"
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold text-[#263238] tabular-nums">
                      {formatCurrency(product.price)}
                    </span>
                    <button
                      onClick={() => moveWishlistToCart(product.id)}
                      disabled={product.stock <= 0}
                      className="h-8 px-3 rounded-lg bg-[#006D77] hover:bg-[#00555E] disabled:bg-[#B0BEC5] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ShoppingBag size={13} />
                      Move to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {wishlistProducts.length > 0 && (
          <div className="p-6 bg-[#F5EFE6] border-t border-[#DDD3C2]">
            <button
              onClick={handleMoveAll}
              className="w-full h-11 rounded-xl bg-[#006D77] hover:bg-[#00555E] text-[#FFFDF9] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag size={16} />
              Add All to Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
