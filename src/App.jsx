import { StoreProvider, useStore } from './context/StoreContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import WishlistDrawer from './components/WishlistDrawer'
import AuthModal from './components/AuthModal'
import QuickViewModal from './components/QuickViewModal'
import ToastContainer from './components/ToastContainer'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import AccountPage from './pages/AccountPage'
import AdminPage from './pages/AdminPage'

function AppShell() {
  const { route } = useStore()

  let page = <HomePage />
  if (route.path === '/products') {
    page = <ProductsPage />
  } else if (route.path.startsWith('/product/')) {
    const slug = route.path.replace('/product/', '').split('/')[0]
    page = <ProductDetailPage slug={slug} />
  } else if (route.path === '/cart') {
    page = <CartPage />
  } else if (route.path === '/checkout') {
    page = <CheckoutPage />
  } else if (route.path === '/account') {
    page = <AccountPage />
  } else if (route.path === '/admin') {
    page = <AdminPage />
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE6] text-[#263238]">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />

      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
      <QuickViewModal />
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  )
}
