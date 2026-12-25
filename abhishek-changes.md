# Abhishek's Changes — Pistara Frontend

Complete log of all audit, performance, SEO, accessibility, UI/UX, and feature updates made to the Pistara React + Vite + Tailwind CSS storefront.

---

## 1. Performance & Asset Optimization
- **Converted all 14 product, category, hero, and brand images to WebP** (`public/images/*.webp`) and removed superseded PNG/JPG files (kept `public/favicon.png` and `public/apple-touch-icon.png` as PNG).
  - Image payload reduced from **18.1 MB → 0.83 MB (-95.4%)**.
  - Total `dist/` bundle reduced from **~19.5 MB → ~1.4 MB (-92.8%)**.
- **Route-level code splitting** (`src/App.jsx`): Lazy-loaded secondary pages (`ShopAllPage`, `ProductDetailPage`, `BoxBuilderPage`, `CheckoutPage`, `CustomerAccountPage`, `MerchantAdminPage`, `AdminOrderDetailPage`) with a `<Suspense>` fallback.
- **Vendor chunking** (`vite.config.js`): Separated `react`, `react-dom`, and `react-router-dom` into a dedicated `vendor` chunk for long-term browser caching.
- **Font & LCP loading** (`index.html`):
  - Preloaded the hero LCP image (`hero-brass-bowls.webp`).
  - Restricted Material Symbols Outlined font to `wght,FILL@400,0..1` with `display=swap`.
  - Loaded Google Fonts non-blocking with `<noscript>` fallback.
- **Image attributes across all pages & components**: Added explicit `width`/`height`, `loading="eager"` on LCP hero/PDP images, and `loading="lazy" decoding="async"` on below-the-fold images.
- **React & Storage optimizations**:
  - `src/context/StoreContext.jsx`: Memoized context `value`, skipped redundant initial-mount `localStorage.setItem` writes, cleared toast timer on unmount, and added `normalizeImagePaths()` so returning users with cached `.png`/`.jpg` paths automatically resolve to `.webp`.
  - `src/components/ProductCard.jsx`: Wrapped in `React.memo`.
  - `src/components/FloatingSupport.jsx`: Added unmount cleanup for reply timeout.
- **Static hosting headers & SPA fallback**:
  - Added `public/_headers` (security headers + `Cache-Control: immutable` for `/assets/*`, 30-day cache for `/images/*`, `must-revalidate` for `/index.html`).
  - Added `public/_redirects` (`/* /index.html 200`).

---

## 2. SEO & Technical Discoverability
- **`index.html`**: Added meta description, canonical URL (`https://pistara.in/`), `robots`, Open Graph tags, Twitter/X Card tags, and Schema.org JSON-LD (`Organization` + `WebSite` with `SearchAction`).
- **`public/robots.txt`**: Allows public routes, disallows `/admin`, `/checkout`, `/account`, and links to the sitemap.
- **`public/sitemap.xml`**: Lists all 11 public URLs (`/`, `/shop`, `/build-box`, and all 8 `/product/:slug` pages).
- **`src/components/SEOHead.jsx`**: Zero-dependency route metadata and JSON-LD helper:
  - Sets unique `<title>`, description, canonical, OG/Twitter tags, and `robots` (`noindex, nofollow` on private routes).
  - Outputs `BreadcrumbList` on `/shop` and `Product` (`AggregateOffer` with exact catalog INR prices and `InStock`) + `BreadcrumbList` on `/product/:slug`.
- **Invalid product slug fix** (`src/pages/ProductDetailPage.jsx`): Replaced silent fallback to `PRODUCTS[0]` with a proper `Harvest Not Found` view (`noindex, follow`).

---

## 3. Accessibility (WCAG 2.2 AA) & Bug Fixes
- **`src/components/StoreLayout.jsx`**: Added skip-to-main-content link, `id="main-content"`, and `overflow-x-clip`.
- **`src/index.css`**: Added visible `:focus-visible` outlines (and removed `input:focus { outline: none; }` so keyboard users always see focus on form controls), defined missing `@keyframes fade-in` for `Toast.jsx`, and added lightweight box texture utilities + `slot-pop` animation (honoring `prefers-reduced-motion`).
- **Dialog focus management**: Added `Escape` key close, body scroll lock, focus-to-close on open, and focus restore on close via the shared `useDialogBehavior` hook (`CartDrawer`, `WishlistDrawer`, `ReviewModal`, and `Header` mobile menu).
- **ARIA & semantic fixes**: Added `aria-label`, `aria-pressed`, `aria-expanded`, `aria-current`, `role="tablist"`/`role="tab"`/`role="tabpanel"` (account tabs), and fixed heading level hierarchy skips.
- **`src/pages/CheckoutPage.jsx`**: Added inline validation for contact, address, and 6-digit PIN code with `aria-invalid` / `role="alert"` (errors clear as you type), disabled empty-cart checkout instead of creating a fake order, labeled Step 4 (`4. Apply Offers & Coupon`), and added `autoComplete` attributes.
- **`src/pages/ShopAllPage.jsx`**: Fixed URL sync bug so navigating from `/shop?cat=almonds` back to `/shop` resets category filters; `Reset All Filters` also resets sort order.
- **`src/components/ScrollToTop.jsx`**: Added retry check so hash links (`/#hampers`, `/#offers`, `/#why-us`) scroll reliably after lazy route loads.
- **`src/components/Toast.jsx`**: Constrained mobile width to avoid overlapping floating support buttons.

---

## 4. UI Polish & Cleanup
- **Aligned container widths** (`HomePage.jsx` `#box-builder`, `BoxBuilderPage.jsx`) to `max-w-[1280px]` to match the navbar, hero, and all sections.
- **Refined `Header.jsx`**: Added subtle frosted translucent sticky bar (`bg-light-surface/95 backdrop-blur-sm`) and tightened 320px mobile spacing.
- **Refined `ProductCard.jsx`**: Subtle hover lift, stronger title hierarchy, larger button padding (`py-2.5`), press feedback, and cleaner `View` CTA.
- **Refined `HomePage.jsx`, `ProductDetailPage.jsx`, `Footer.jsx`**: Elevated hero badge, smooth category arrow hover glide, subtle hover transitions on coupon/hamper/review cards and footer links.
- **Removed unused Quick View modal**:
  - Deleted `src/components/QuickViewModal.jsx`.
  - Removed `<QuickViewModal />` from `src/App.jsx` and dead `quickView` / `setQuickView` state from `src/context/StoreContext.jsx`.

---

## 5. Single Product View by ID
- **`src/components/ProductCard.jsx`**: Replaced the `Quick View` popup button with a **`View`** `<Link>` navigating directly to `/product/${product.id}?weight=${selectedWeight}`.
- **`src/pages/ProductDetailPage.jsx`**: Resolves products by either `id` or `slug` (`p.id === slug || p.slug === slug`), pre-selects `?weight=` when provided, and keeps canonical URLs pointing to `/product/${product.slug}`.

---

## 6. Build Your Own Dry Fruit Box
- **`src/data/catalog.js`**: Enriched `BOX_BUILDER_ITEMS` with `category`, `origin`, `tag`, `proteinPer100g`, and `caloriesPer100g` (fixed `b-trail` short label from `Seeds Mix` to `Trail Mix`).
- **`src/pages/BoxBuilderPage.jsx` & `src/pages/HomePage.jsx`**:
  - Cleaned up clutter to keep a calm 3-step studio (**1. Box Size & Finish**, **2. Pick Dry Fruits**, **3. Optional Gift Note**).
  - Enlarged dry-fruit cards (`grid-cols-1 sm:grid-cols-2`, larger thumbnails, non-truncated names), enlarged **`−` / `count` / `+`** steppers (`w-10 h-10`), and enlarged live box tray compartments (`h-28`–`h-32`).
  - Fixed `+` / `−` behavior: removed nested `setState` calls and kept `+` always active—filling empty slots first, then auto-expanding box size (`4 → 6 → 8` on homepage, `4 → 6 → 9` in studio) with newly opened slots starting empty.
  - Kept `Clear`, `Surprise Me`, individual slot `×` remove buttons, quantity stepper, `Add to Bag`, and `Buy Now`.

---

## 7. Flipkart-Style Ratings, Reviews & Profile Avatars
- **`src/data/catalog.js`**: Expanded `INITIAL_REVIEWS` to 12 varied reviews (5★, 4★, 3★) across products (`kaju`, `mamra`, `pista`, `walnut`, `dates`, `figs`, hampers, custom box) with `title`, `packSize`, `helpful`, `notHelpful`, `date`, and `avatar`.
- **Created 4 local lightweight SVG profile avatars** in `public/images/` (`avatar-f1.svg`, `avatar-m1.svg`, `avatar-f2.svg`, `avatar-m2.svg`; ~0.8–1.0 KB each).
- **`src/pages/ProductDetailPage.jsx`**:
  - Built Flipkart-style summary panel with overall rating, clickable 5★–1★ horizontal breakdown bars, and **Rate Product** button.
  - Added star filter pills (`All`, `5★`–`1★`), **Certified Buyers** toggle, sort dropdown (`Most Helpful`, `Newest First`, `Highest Rated`, `Lowest Rated`), colored rating pills, reviewer avatar `<img>`, name, city, date, pack size, and interactive Helpful / Not Helpful voting.
  - Enabled pagination (`3` reviews per page) across all product pages.
- **`src/components/ReviewModal.jsx` & `src/context/StoreContext.jsx`**: Added optional **Review Headline** input and `localStorage` review hydration merge so returning users receive enriched reviews and avatars without losing submitted reviews.

---

## 8. Pagination
- **Created `src/components/Pagination.jsx`**: Reusable, accessible pagination bar (`Prev`, page numbers, `Next`, *"Showing X–Y of Z"*); auto-hides when items fit on a single page.
- Integrated into:
  - **`src/pages/ShopAllPage.jsx`** (6 products/page, resets on filter/search/sort).
  - **`src/pages/ProductDetailPage.jsx`** (3 reviews/page, resets on filter/sort/product change).
  - **`src/pages/MerchantAdminPage.jsx`** (5 orders/page, resets on status filter/search).
  - **`src/pages/CustomerAccountPage.jsx`** (4 orders/page).

---

## 9. Merchant Admin Dashboard Upgrades (`src/pages/MerchantAdminPage.jsx`)
- **Sticky sidebar** with live pending-dispatch badge on *Orders*, low-stock alert dot on *Inventory*, hub status indicator, and *View Storefront* link.
- **Sticky top bar** with `Cashfree Live` pill and live order search (ID, customer, city, item).
- **Executive KPI row** with tinted icon badges (*Gross Revenue*, *Pending Dispatch*, *Avg Order Value*, *Low-Stock Alerts*).
- **Interactive Revenue & Orders Chart** (zero external chart libs): Toggle **Revenue / Orders** and **7D / 30D**, hover/focus/click any bar to inspect exact revenue and orders, peak day highlighted.
- **Live Split Summary Bars**: *Order Fulfillment Split* (Packing / Dispatched / Delivered) and *Payment Method Split* (Prepaid vs COD).
- **Refined Orders Table**: Status filter pills with live counts, **Export CSV** button for filtered orders, stacked columns, empty-filter state, pagination, and **`Action → View`** links navigating directly to the dedicated order detail page (slide-over drawer popup removed).
- **Upgraded Inventory & Coupons panels**: Status pills (`Healthy` / `Moderate` / `Low Stock`), warning tint when `≤ 25 kg`, `−5` / `+10` kg buttons, clean *Active*/*Paused* badges, and inline *+ New Coupon* form.

---

## 10. Dedicated Admin Order Details Page (`src/pages/AdminOrderDetailPage.jsx`)
- Added dedicated lazy-loaded route **`/admin/orders/:orderId`** (`noindex, nofollow`) replacing the slide-over drawer popup.
- Sticky Merchant Console sidebar with *Back to Dashboard*, *Order Details*, and *View Storefront* navigation.
- Breadcrumb (`Dashboard / Orders / #ID`), **Print** summary button, and **Order Total** summary.
- **Interactive 3-stage fulfillment progress bar** (`Packing` → `Dispatched` → `Delivered`) clickable to update status in one tap.
- **Stage-specific fulfillment panel** (`updateOrderDispatch` in `StoreContext.jsx`, persisted to `localStorage`):
  - **Packing**: Clean *Currently Packing* card with **Move to Dispatched →** button (Tracking & Dispatch form intentionally hidden during packing).
  - **Dispatched**: Full **Tracking & Dispatch** form with **Update Status** select, **Courier Partner** select, **Tracking ID / AWB** input (≥ 4 chars validation + 1-click copy), **ETA** input, and **Save Dispatch & Tracking**.
  - **Delivered**: Clean **Delivery Outcome** selector with **Delivery Successful** (`check_circle`) and **Delivery Failed** (`cancel`) cards, descriptions, optional delivery note/reason, and save action.
- Complete order data grid: **Order Items** & **Payment Breakdown** (subtotal, discount, GST 5% included, shipping, payment method, grand total) on the left; **Customer** (`Call` / `WhatsApp`), **Delivery Address**, and **Order Metadata** (Order ID, City, Coupon, Placed date) on the right.
- Clean **Order Not Found** state for invalid order IDs.

---

## 11. Removed Separate Customer Tracking Page
- Deleted `src/pages/OrderTrackingPage.jsx` and removed the `Customer Tracking` / `Customer View` buttons from `AdminOrderDetailPage.jsx`.
- Replaced the standalone page with an embedded **Shipment Timeline** inside the `Dispatched` **Tracking & Dispatch** panel on `/admin/orders/:orderId` and inline courier/AWB/ETA details directly on each order card inside `CustomerAccountPage.jsx`.
- Updated `AnnouncementBar.jsx`, `Footer.jsx`, `Header.jsx`, `CheckoutPage.jsx`, and `public/robots.txt` to remove dead `/track-order` links (kept redirect `/track-order` → `/account` in `App.jsx` for old bookmarks).

---

## 12. Component Architecture & Refactoring
- **New custom hooks (`src/hooks/`)**:
  - `useDialogBehavior.js`: Shared accessible dialog/drawer behavior (`Escape`, scroll lock, focus-to-close, focus restore) replacing duplicated effects in `CartDrawer`, `WishlistDrawer`, `ReviewModal`, and `Header`.
  - `usePagination.js`: Shared pagination state, auto-reset on filter/search/sort changes, and slicing replacing duplicated logic in `ShopAllPage`, `ProductReviews`, `MerchantAdminPage`, and `CustomerAccountPage`.
- **New reusable UI components (`src/components/`)**:
  - `Breadcrumb.jsx`: Shared accessible breadcrumb trail across `ShopAllPage`, `ProductDetailPage`, `BoxBuilderPage`, and `AdminOrderDetailPage`.
  - `QuantityStepper.jsx`: Shared `−` / count / `+` stepper reused in `HomeBoxBuilder` and `BoxBuilderPage`.
  - `AdminSidebar.jsx`: Shared sticky Merchant Console sidebar for both `MerchantAdminPage` (`mode="dashboard"`) and `AdminOrderDetailPage` (`mode="detail"`).
- **Split oversized pages into focused feature components**:
  - `HomeBoxBuilder.jsx` extracted from `HomePage.jsx` (`1,073 → 635` lines, **-40.8%**).
  - `ProductReviews.jsx` extracted from `ProductDetailPage.jsx` (`819 → 490` lines, **-40.2%**).
  - `AdminRevenueChart.jsx` extracted from `MerchantAdminPage.jsx` (`987 → 720` lines, **-27.1%**).
- **Verification**: `npm run build` succeeded in **2.53s** and **26/26** static, SEO, security, and SSR route checks passed (including valid/invalid product & order ID routes, all 3 fulfillment stages, heading hierarchy, image `alt` + dimensions, and zero broken links or `console.*` calls).

---

## 13. Section-Based Page Componentization
- **Shared heading component (`src/components/SectionHeading.jsx`)**: Reusable section header supporting `eyebrow`, `title`, `subtitle`, `align` (`left`/`center`), `breakpoint` (`sm`/`lg`), `action`, and `className` — replaced 5 duplicated heading blocks across Home sections.
- **Extracted 30 independent section components under `src/components/sections/`** (preserving exact UI, section order, routes, and business logic):
  - **`home/` (8 sections)**: `HeroSection`, `CategorySection`, `BestsellersSection`, `OffersSection`, `WhyChooseUsSection`, `HampersSection`, `ReviewsSection`, `SubscriptionSection` (isolated local slider, filter/sort, and subscription frequency state).
  - **`shop/` (3 sections)**: `ShopFiltersPanel`, `ShopResultsSection`, `RecentlyViewedSection`.
  - **`product-details/` (3 sections)**: `ProductOverviewSection` (owns local PIN checker state), `ProductNutritionSection`, `FrequentlyBoughtSection`.
  - **`box-builder/` (2 sections)**: `BoxBuilderControlsSection`, `BoxBuilderPreviewSection`.
  - **`checkout/` (2 sections)**: `CheckoutFormSection`, `CheckoutSummarySection`.
  - **`account/` (4 sections)**: `AccountOrdersSection`, `AccountSubscriptionsSection`, `AccountAddressesSection` (owns local add-address form state), `AccountWishlistSection`.
  - **`admin/` (8 sections)**: `AdminKpiSection`, `AdminSplitBarsSection`, `AdminOrdersSection`, `AdminInventorySection`, `AdminCouponsSection` (owns local coupon form state), `OrderFulfillmentSection` (owns local dispatch/delivery form state), `OrderItemsPaymentSection`, `OrderCustomerMetaSection`.
- **Refactored all 8 pages into clean section compositions** (**4,667 → 1,537 lines, -67.1%**):
  - `HomePage.jsx`: `635 → 56` lines (**-91.2%**)
  - `AdminOrderDetailPage.jsx`: `728 → 146` lines (**-79.9%**)
  - `MerchantAdminPage.jsx`: `720 → 186` lines (**-74.2%**)
  - `CustomerAccountPage.jsx`: `523 → 162` lines (**-69.0%**)
  - `CheckoutPage.jsx`: `582 → 181` lines (**-68.9%**)
  - `BoxBuilderPage.jsx`: `566 → 278` lines (**-50.9%**)
  - `ProductDetailPage.jsx`: `490 → 250` lines (**-49.0%**)
  - `ShopAllPage.jsx`: `423 → 278` lines (**-34.3%**)
- **Reused existing shared components unchanged**: `StoreLayout`, `SEOHead`, `Icon`, `BrandLogo`, `Breadcrumb`, `Pagination`, `QuantityStepper`, `ProductCard`, `HomeBoxBuilder`, `ProductReviews`, `AdminSidebar`, `AdminRevenueChart`, `usePagination`, and `useDialogBehavior`.
- **Verification**: `npm run build` succeeded in **2.34s** (96 modules, 14 assets in `dist/assets/`), and **22/22** static & Vite SSR checks passed across all 15 route/state combinations (single `<h1>`, `alt`/`width`/`height` on all `<img>` tags, exact section ordering, zero `console.*`/XSS sinks, zero React 18 `fetchPriority` JSX props, all `/images/*` assets verified, and stage-specific admin fulfillment guards confirmed).

---

## Commit History (`origin/main`)

| Commit | Summary |
| --- | --- |
| `366fc5f` | Optimize frontend performance (WebP -95.4%), SEO, accessibility, and interactive box builder |
| `d6c350f` | Refine UI, replace quick-view modal with `/product/:id` route, add Flipkart-style reviews, avatars, and pagination |
| `dd3b723` | Upgrade admin dashboard with interactive chart, add `/admin/orders/:orderId` page, remove tracking page, and add `abhishek-changes.md` |
| `5868404` | Refactor oversized pages into reusable components and custom hooks (`useDialogBehavior`, `usePagination`, `Breadcrumb`, `QuantityStepper`, `AdminSidebar`, `AdminRevenueChart`, `ProductReviews`, `HomeBoxBuilder`) |
