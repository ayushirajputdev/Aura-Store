# Aura Store

A responsive, modern e-commerce web application built with **React + Vite + Tailwind CSS** using a warm Teal Blue & Beige editorial palette and full `localStorage` persistence.

## Theme Palette
- **Primary Teal:** `#006D77` (navbar, buttons, accents, admin headers)
- **Secondary Light Teal:** `#83C5BE` (hover states, badges, highlights)
- **Background Beige:** `#F5EFE6` / `#EDE4D3` (page background, sidebar, subtle sections)
- **Card Cream:** `#FFFDF9` with dark charcoal text `#263238`

## Features
- **Top Navigation Bar:** Logo, Home, Products, live instant Search Bar, Wishlist icon with count badge, Cart icon with count badge & live total price, and Login/Account button.
- **Storefront Pages:** Editorial Home page, filterable Products catalog (category, brand, price range slider, rating, stock/sale filters, sort, grid/list toggle), Product Detail page with variant swatches, highlights, specs, reviews & review submission.
- **Cart, Wishlist & Checkout:** Slide-out Cart & Wishlist drawers, promo codes (`AURA10` for 10% off, `WELCOME15` for 15% off), free-shipping progress bar, simulated Checkout with order confirmation receipt.
- **User Accounts & Admin Dashboard:** Profile & saved shipping address, expandable Order History, and a Teal-header Admin Dashboard with KPI metrics, inventory chart, and full CRUD for Products (including preset photos & local image upload), Orders, Categories, Brands, Users, and Reset Demo Data.
- **localStorage Persistence:** All products, categories, brands, users, cart, wishlist, orders, and newsletter signups are pre-seeded and persisted locally.

## Demo Accounts
- **Customer:** `maya@aurastore.com` / `aura123`
- **Admin:** `admin@store.com` / `admin123`

## Local Development
```bash
npm install
npm run dev
```

## Build for GitHub Pages
```bash
npm run build
```
The production build outputs to `./dist` with relative asset paths (`base: './'`) and hash routing (`#/`), ready to deploy to GitHub Pages manually or via the included `.github/workflows/deploy.yml` workflow.
