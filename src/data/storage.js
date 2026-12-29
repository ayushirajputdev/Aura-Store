import {
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  initialBrands,
  initialCart,
  initialCategories,
  initialOrders,
  initialProducts,
  initialUsers,
  initialWishlist,
} from './seedData'

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn(`Could not persist ${key} to localStorage:`, err)
  }
}

export function seedLocalStorageIfNeeded(force = false) {
  const currentVersion = readStorage(STORAGE_KEYS.version, null)
  const shouldSeed = force || currentVersion !== STORAGE_SCHEMA_VERSION

  if (shouldSeed) {
    writeStorage(STORAGE_KEYS.version, STORAGE_SCHEMA_VERSION)
    writeStorage(STORAGE_KEYS.products, initialProducts)
    writeStorage(STORAGE_KEYS.categories, initialCategories)
    writeStorage(STORAGE_KEYS.brands, initialBrands)
    writeStorage(STORAGE_KEYS.users, initialUsers)
    writeStorage(STORAGE_KEYS.cart, initialCart)
    writeStorage(STORAGE_KEYS.wishlist, initialWishlist)
    writeStorage(STORAGE_KEYS.orders, initialOrders)
    writeStorage(STORAGE_KEYS.session, force ? null : readStorage(STORAGE_KEYS.session, null))
    writeStorage(STORAGE_KEYS.newsletter, force ? [] : readStorage(STORAGE_KEYS.newsletter, []))
    return true
  }
  return false
}

export function loadInitialState() {
  seedLocalStorageIfNeeded(false)
  return {
    products: readStorage(STORAGE_KEYS.products, initialProducts),
    categories: readStorage(STORAGE_KEYS.categories, initialCategories),
    brands: readStorage(STORAGE_KEYS.brands, initialBrands),
    users: readStorage(STORAGE_KEYS.users, initialUsers),
    session: readStorage(STORAGE_KEYS.session, null),
    cart: readStorage(STORAGE_KEYS.cart, initialCart),
    wishlist: readStorage(STORAGE_KEYS.wishlist, initialWishlist),
    orders: readStorage(STORAGE_KEYS.orders, initialOrders),
    newsletter: readStorage(STORAGE_KEYS.newsletter, []),
  }
}
