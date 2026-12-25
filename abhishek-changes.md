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

## 14. Dedicated Admin Orders Page (`/admin/orders`) & UX Polish
- **New lazy-loaded route `/admin/orders`** (`src/pages/AdminOrdersPage.jsx`, `noindex, nofollow` via `SEOHead`, wired in `src/App.jsx`).
- **Shared CSV export helper** (`src/utils/exportOrdersCsv.js`): Extracted duplicated CSV export logic from `MerchantAdminPage.jsx` so both dashboard and orders queue reuse one helper.
- **Updated navigation (`src/components/AdminSidebar.jsx`, `MerchantAdminPage.jsx`, `AdminOrderDetailPage.jsx`)**:
  - Added `mode="orders"` to `AdminSidebar` and linked **Orders** directly to `/admin/orders` across all admin pages (retaining the live pending-dispatch count badge).
  - Added **View All →** link next to *Recent Orders* on `MerchantAdminPage.jsx`.
  - Updated the `Orders` breadcrumb on `AdminOrderDetailPage.jsx` to link to `/admin/orders`.
- **Progressive-disclosure filter toolbar** (`src/components/sections/admin/AdminOrdersFilters.jsx`):
  - **Primary single-row toolbar**: Search (Order ID, customer, phone, city, AWB, courier, coupon, item name), **Payment** (`All`, `Prepaid`, `COD Only`, `UPI`, `Card`, `NEFT`), **Order Value** (`All Values`, `Under ₹1,500`, `₹1,500 – ₹5,000`, `₹5,000+`), **Sort** (`Newest`, `Oldest`, `Value: High–Low`, `Value: Low–High`, `Customer: A–Z`), and a **`More Filters`** toggle with active-filter count badge.
  - **Expandable secondary filters**: **Courier** (dynamic from orders), **City** (dynamic from orders), **Coupon** (`With Coupon` / `No Coupon`), **Address Type** (`Home` / `Office`), **From / To Date**, and one-click **Quick Date presets** (`Today`, `Last 7 Days`, `Last 30 Days`, `Clear dates`).
  - Removable active filter chips and **`Reset all`** stay visible even when `More Filters` is collapsed.
- **UX & scannability upgrades** (`src/components/sections/admin/AdminOrdersSection.jsx`, `AdminOrdersPage.jsx`):
  - Eliminated 3× duplicate status controls on `/admin/orders`: the **4 clickable status summary cards** (`All Orders`, `Packing`, `Dispatched`, `Delivered` with `%` share of queue) act as the single source of truth (`showStatusPills={false}` on `/admin/orders`, kept on dashboard).
  - Added optional **`Courier & AWB` column** (`showLogistics`), live **filtered order count & total value badge** (e.g. `4 orders · ₹22,735`), amber **COD badges** vs green **Paid** badges, subtle left-border status accents (`warning`/`gold-accent`/`success`), `date · time`, `Home`/`Office`, and coupon metadata.
  - Added **`Rows per page` selector** (`5`, `10`, `25`, `50`) and always-visible range summary alongside `<Pagination />`, auto-resetting to page 1 on any filter/search/sort/page-size change.
  - Improved no-results empty state with a clearer message and primary `Reset All Filters` button.
- **Verification**: `npm run build` succeeded in **2.44s** (`AdminOrdersPage` lazy chunk: `16.34 kB` / `4.75 kB` gzip) and **23/23** static & Vite SSR checks passed (including `/admin/orders` asserting no duplicate status dropdown/pills, presence of `Courier & AWB`, `More Filters`, `Orders per page`, range summary, and `Export CSV`).

---

## 15. Admin Customers Directory, Detail Page & Profile Avatars
- **Shared customer utility (`src/utils/adminCustomers.js`)**:
  - `getCustomerKey()` normalizes phone numbers to accurately group repeat orders (e.g., Ananya Sharma's 2 orders into 1 customer profile).
  - `aggregateCustomers()` derives real metrics only: `orderCount`, `totalSpent`, `totalDiscount`, `avgOrderValue`, `activeCount`, `deliveredCount`, `prepaidCount`, `codCount`, `addresses`, `couponsUsed`, `topProducts`, `firstOrderDate`, `lastOrderDate`, and `avatar`.
  - `getCustomerAvatar()` maps customers to the existing local SVG avatars (`/images/avatar-f1.svg`, `/images/avatar-m1.svg`, `/images/avatar-f2.svg`, `/images/avatar-m2.svg`) with a deterministic hash fallback for newly placed orders.
  - `exportCustomersCsv()` exports filtered customer rows.
- **New lazy-loaded routes** (`src/App.jsx`, `noindex, nofollow` via `SEOHead`):
  - **`/admin/customers`** (`src/pages/AdminCustomersPage.jsx`) — 4 clickable segment KPI cards (`All Customers`, `Repeat Buyers`, `Active Orders`, `High Value` with `%` share), progressive-disclosure filter toolbar (`src/components/sections/admin/AdminCustomersFilters.jsx`: Search, Order Status, Spend Range, Sort, expandable **City**, **Payment Preference**, **Address Type**, **Coupon Usage**, removable active chips, `Reset all`), and paginated customers table (`src/components/sections/admin/AdminCustomersSection.jsx`) with avatar `<img>`, badges, `Rows per page` (`5`, `10`, `25`, `50`), range summary, `Export CSV`, and **`Action → View`** links.
  - **`/admin/customers/:customerKey`** (`src/pages/AdminCustomerDetailPage.jsx`) — dedicated customer detail page with avatar `<img>`, `Call` / `WhatsApp` / `Print` actions, 4 KPI cards, status-filtered paginated **All Orders** list linking directly to `/admin/orders/:orderId`, **Addresses**, **Most Ordered Products**, **Coupons & Summary**, and a **Customer Not Found** state.
- **Updated navigation & avatars across admin pages**:
  - `src/components/AdminSidebar.jsx`: Added **Customers** navigation link across all modes (`dashboard`, `orders`, `customers`, `detail`, `customer-detail`).
  - `src/components/sections/admin/OrderCustomerMetaSection.jsx`: Replaced initials circle with customer avatar `<img>` and linked the customer name / **`View Profile →`** to `/admin/customers/:customerKey`.
- **Verification**: `npm run build` and **26/26** static & Vite SSR checks passed (including avatar `<img>` rendering on `/admin/customers`, `/admin/customers/919820144512`, and `/admin/orders/VH-2026-88412`).

---

## 16. Admin Custom Message Page (`/admin/customers/:customerKey/message`)
- **New lazy-loaded route `/admin/customers/:customerKey/message`** (`src/pages/AdminCustomerMessagePage.jsx`, `noindex, nofollow` via `SEOHead`, wired in `src/App.jsx`).
  - **Channel selector**: `WhatsApp`, `SMS`, and `Email` (shows `Subject` field for `Email`).
  - **Quick Templates** populated from real customer/order/coupon data (*Order Update*, *Thank You*, *Delivery Check-in*, *Special Offer*).
  - **Composer**: Live character count (`0/600`), inline validation, quick variable insert chips (`+ First Name`, `+ Order ID`, `+ City`, `+ Coupon`), live message preview bubble, and pre-filled **`Open in WhatsApp`** action when `WhatsApp` is selected.
  - **Sent History panel** persisted per customer in `localStorage` (explicitly marked `Logged` since delivery is simulated client-side until a messaging API is wired).
  - Proper **Customer Not Found** state for invalid `:customerKey` IDs.
- **State & persistence** (`src/context/StoreContext.jsx`): Added `customerMessages` and `sendCustomerMessage()` persisted under `pistara_customer_messages`.
- **Entry points & sidebar**:
  - `src/pages/AdminCustomerDetailPage.jsx`: Added **`Send Message`** action button in the sticky header next to Call / WhatsApp / Print.
  - `src/components/sections/admin/AdminCustomersSection.jsx`: Added compact send-message icon link next to **`View`** on each customer row.
  - `src/components/AdminSidebar.jsx`: Added `mode="customer-message"` linking back to `Dashboard`, `All Customers`, `Customer Profile`, and active `Send Message`.
- **Verification**: `npm run build` succeeded in **2.58s** (`AdminCustomerMessagePage` lazy chunk: `14.80 kB` / `4.11 kB` gzip) and **28/28** static & Vite SSR checks passed (including `/admin/customers/919820144512/message`, `/admin/customers/invalid-key/message`, and the `Send Message` entry link on `/admin/customers/919820144512`).

---

## 17. Admin Inventory CRUD Pages, Product Images & Coupons Page
- **New lazy-loaded Inventory pages** (`src/App.jsx`, `noindex, nofollow` via `SEOHead`):
  - **`/admin/inventory`** (`src/pages/AdminInventoryPage.jsx`): 4 clickable status KPI cards (`All Batches`, `Healthy`, `Moderate`, `Low Stock`), search, sort, `Export CSV`, **`+ Add Batch`** link, product thumbnail `<img>` per row, capacity bar, quick `−5`/`+10` adjust, **`Edit`** + **`View`** actions, and paginated table.
  - **`/admin/inventory/new`** & **`/admin/inventory/:invId/edit`** (`src/pages/AdminInventoryFormPage.jsx`): Full create/edit form with inline validation, **8-tile Product Image Picker**, **Live Preview** card, and inline-confirmed **Delete Batch** on edit mode.
  - **`/admin/inventory/:invId`** (`src/pages/AdminInventoryDetailPage.jsx`): Single-batch view with `76×76` product image, `Edit Batch`/`Print` actions, 4 KPI cards, capacity bar, quick (`−25` to `+25`) + custom delta stock adjuster with optional reason/note, timestamped **Stock Activity Log**, metadata, inline-confirmed **Delete Batch**, and **Batch Not Found** state.
- **Shared inventory image helper** (`src/utils/inventoryImages.js`): 8 verified local WebP options and `getInventoryImage(item)` keyword fallback used across `AdminInventoryPage`, `AdminInventoryDetailPage`, `AdminInventoryFormPage`, and `AdminInventorySection` on the dashboard.
- **Inventory CRUD state** (`src/context/StoreContext.jsx`): Added `createInventoryItem`, `updateInventoryItem`, `deleteInventoryItem` (with `image` support), and enhanced `adjustInventory(invId, delta, note)` to record timestamped `history` entries and `updatedAt`.
- **New lazy-loaded Coupons page `/admin/coupons`** (`src/pages/AdminCouponsPage.jsx`): 3 clickable status KPI cards (`All Coupons`, `Active`, `Paused`) + `Total Redemptions`, inline **`+ New Coupon`** form, search, sort, `Export CSV`, 1-click **Copy**, `Pause`/`Enable` toggle, and paginated table.
- **Navigation updates**: Updated `AdminSidebar.jsx` with `/admin/inventory`, `/admin/coupons`, `mode="inventory"`, `mode="inventory-detail"`, `mode="inventory-form"`, and `mode="coupons"`; added **`Manage All →`** links from `AdminInventorySection` and `AdminCouponsSection` on `MerchantAdminPage.jsx`.

---

## 18. Master Frontend Audit, Deduplication, Reorder-Point Fixes & CSV Hardening
- **New shared utility** (`src/utils/adminHelpers.js`):
  - `csvCell()` & `downloadCsv()` — single CSV download helper with formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r` prefixing) and quote escaping (**4 duplicated Blob/anchor sites → 1**).
  - `parseOrderTimestamp()` — unified order date/time parser (**2 definitions → 1**).
  - `formatTimestamp()` — unified `en-IN` timestamp formatter used in `StoreContext.jsx` (**4 inline sites → 1**).
  - `getStockStatus()`, `getLowStockCount()`, `getPendingDispatchCount()` — fixed **7 hardcoded `stockKg <= 25` bugs** so custom per-batch `reorderPoint` values drive all low-stock badges and sidebar alerts consistently.
- **New reusable table footer** (`src/components/TablePaginationFooter.jsx`): Replaced **4 verbatim copies** of the `Rows per page` + range summary + `<Pagination />` bar across `AdminOrdersSection`, `AdminCustomersSection`, `AdminInventoryPage`, and `AdminCouponsPage`.
- **Verification**: `npm run build` succeeded in **2.67s** (112 modules; all refactored admin chunks reduced in size) and **34/34** static & Vite SSR checks passed across every storefront and admin route. Zero `stockKg <= 25` sites, zero `console.*` calls, zero XSS sinks, and zero broken `/images/*` paths remain.

---

## 19. Admin Product Catalog CRUD, Dynamic Pack Sizes & Storefront Sync
- **New lazy-loaded Catalog routes** (`src/App.jsx`, `noindex, nofollow` via `SEOHead`):
  - **`/admin/catalog`** (`src/pages/AdminCatalogPage.jsx`): 4 KPI cards (clickable `All Products`, `In Stock`, `Out of Stock` + `Categories`), search (name, ID, slug, origin, badge), category filter, sort (`Popular`, `Price: Low–High`, `Price: High–Low`, `Name: A–Z`), dynamic multi-pack CSV export, **`+ Add Product`** button, 1-click availability toggle, live storefront link, **`Edit`** action, and paginated table via `TablePaginationFooter`.
  - **`/admin/catalog/new`** & **`/admin/catalog/:productId/edit`** (`src/pages/AdminCatalogFormPage.jsx`): 6-section create/edit studio covering:
    1. **Basic Identity & Category** (auto-slugify `id`/`slug` on create, catalog category, homepage group, origin, badge, `In Stock` toggle).
    2. **Dynamic Pack Sizes & Pricing (INR)**: Single header **`Add Pack Size`** button opens an accessible pop-up modal (`useDialogBehavior`, rendered outside `<form>`; inline picker panel and duplicate dashed grid tile removed) to add presets (`50g`–`5kg`, `100gm`–`500gm`, `1 pack`, `1 box`, `6 pcs`, `12 pcs`) or custom size + unit (`g`, `gm`, `kg`, `ml`, `L`, `pcs`, `pack`, `box`, `jar`, `dozen`, or custom unit), inline edit/remove rows, live `% OFF` badges, and duplicate / `selling > MRP` validation.
    3. **Description, Ingredients & Harvest Story**.
    4. **Product Specifications** (shelf life, packaging, allergen, storage).
    5. **Nutrition Facts** with editable serving basis (`100g`, `100gm`, `100ml`, `30g`, `50g`, `1 pack`, `1 piece`, `1 box`) and add/remove rows.
    6. **Product Images (Max 5)** via the new `MultiImageUploader` component.
    - Includes a sticky **Storefront Preview** card and inline-confirmed **Delete Product** on edit mode.
- **New shared helpers & components**:
  - `src/utils/productPrices.js`: `PRESET_PACK_SIZES`, `PACK_UNIT_OPTIONS`, `SERVING_BASIS_PRESETS`, `formatPackLabel()`, `parsePackSize()`, `getPackSizes()`, `getDefaultPackSize()`, and `getPackPricePair()`.
  - `src/components/MultiImageUploader.jsx`: Reusable 5-slot uploader with local file upload (2 MB/file limit stored as Data URLs), **Set Main** promotion, removal, and collapsible Pistara catalog library picker.
- **Dynamic `products` state & storefront sync** (`src/context/StoreContext.jsx`):
  - Added `products`, `createProduct`, `updateProduct`, `toggleProductStock`, and `deleteProduct` persisted to `localStorage` under `pistara_products`.
  - Updated storefront & shared components to read `products` from `useStore()` and resolve dynamic pack sizes via `productPrices.js` instead of hardcoded `PRODUCTS` / `'250g'` keys: `Header.jsx`, `ProductCard.jsx`, `ReviewModal.jsx`, `WishlistDrawer.jsx`, `AccountWishlistSection.jsx`, `BestsellersSection.jsx`, `RecentlyViewedSection.jsx`, `ProductOverviewSection.jsx`, `ProductNutritionSection.jsx` (renders `product.servingSize`), `FrequentlyBoughtSection.jsx` (guarded for `companions.length >= 2` with dynamic bundle count), `HomePage.jsx`, `ShopAllPage.jsx`, and `ProductDetailPage.jsx`.
- **Navigation updates** (`src/components/AdminSidebar.jsx`): Added **Catalog** (`/admin/catalog`) nav link plus `mode="catalog"` and `mode="catalog-form"`.

---

## 20. Upgraded Admin Inventory Management (Picker, Units, Pricing & Gallery)
- **New reusable searchable dropdown** (`src/components/SearchableSelect.jsx`): Accessible `role="combobox"` / `role="listbox"` selector with keyboard navigation, outside-click close, thumbnails, and clear button.
- **Enhanced Inventory Create/Edit Form** (`src/pages/AdminInventoryFormPage.jsx`):
  - **Catalog product auto-fill**: Selecting a product via `SearchableSelect` populates name, SKU, category, origin, shelf life, storage notes, suggested batch code, default 1kg/top-pack selling price, and up to 5 gallery images.
  - **Flexible measurement units**: Supports `kg`, `gm`, `g`, `ml`, `L`, `pcs`, `box`, `pack`, `jar`, `dozen`, or a custom unit across validation, preview, CSV export, detail view, and activity logs.
  - **Extended batch metadata & pricing**: Added `sku`, `costPrice`, `sellingPrice` (with live margin ₹ and `%`), `harvestDate`, `expiryDate` (validated after harvest date), `shelfLife`, `grade`, `supplier`, and `warehouse`.
  - **Multi-image gallery**: Replaced single-image picker with `MultiImageUploader` (up to 5 images per batch) backed by `MAX_INVENTORY_IMAGES` and `getInventoryImages()` in `src/utils/inventoryImages.js`.
- **Updated Inventory Detail, List & Dashboard** (`src/pages/AdminInventoryDetailPage.jsx`, `src/pages/AdminInventoryPage.jsx`, `src/components/sections/admin/AdminInventorySection.jsx`, `src/context/StoreContext.jsx`):
  - Detail page now features an interactive thumbnail gallery, cost/selling/margin breakdown, extended batch metadata, and unit-aware stock KPIs, quick deltas, and adjustment logs.
  - Inventory list, CSV export (added `Unit` column), and dashboard section now display each batch's configured `unit` instead of hardcoded `kg`.
  - `createInventoryItem`, `updateInventoryItem`, and `adjustInventory` in `StoreContext.jsx` persist `images`, `unit`, `sku`, pricing, dates, supplier, warehouse, and grade.

---

## 21. Admin Categories Page (`/admin/categories`) & Dynamic Category Sync
- **New lazy-loaded route `/admin/categories`** (`src/pages/AdminCategoriesPage.jsx`, `noindex, nofollow` via `SEOHead`, wired in `src/App.jsx`):
  - **4 KPI cards**: clickable `All Categories`, `Active`, `Hidden`, plus `On Homepage` summary card.
  - **Filter & sort toolbar**: search (name, ID, subtitle, filter key), placement filter (`Homepage + Shop` / `Shop Only`), sort (`Default`, `Name: A–Z`, `Name: Z–A`, `Most Products`), and CSV export (`downloadCsv`).
  - **Paginated table** (`TablePaginationFooter`): thumbnail `<img>`, name/subtitle/ID, filter key badge, live linked product count from `products`, placement badge, 1-click **Active / Hidden** toggle, storefront `/shop?cat=...` link, and **Edit** button.
  - **Accessible Create / Edit Category pop-up modal** (`useDialogBehavior`): auto-slugified ID on create, shop filter key presets (`datalist`), cover image upload (≤ 2 MB Data URL) or Pistara library picker (`INVENTORY_IMAGE_OPTIONS`), `Active` / `Show on Homepage` toggles, inline validation, and inline-confirmed **Delete**.
- **Dynamic `categories` state & storefront sync** (`src/context/StoreContext.jsx`):
  - Added `categories` persisted under `pistara_categories` (seeded from `CATEGORIES`) plus `createCategory`, `updateCategory`, `toggleCategoryActive`, and `deleteCategory`.
  - Updated `CategorySection.jsx` (filters `active` & `showOnHome`), `ShopAllPage.jsx`, `AdminCatalogPage.jsx`, and `AdminCatalogFormPage.jsx` to read live categories from `useStore()`.
- **Navigation update** (`src/components/AdminSidebar.jsx`): Added **Categories** (`/admin/categories`) nav link and `mode="categories"`.
- **Verification**: `npm run build` succeeded in **2.82s** (118 modules; lazy chunks include `AdminCategoriesPage`: `24.28 kB` / `6.25 kB` gzip, `AdminCatalogPage`: `15.61 kB` / `4.29 kB` gzip, `AdminCatalogFormPage`: `31.07 kB` / `7.57 kB` gzip, `AdminInventoryFormPage`: `25.49 kB` / `6.88 kB` gzip, `MultiImageUploader`: `5.57 kB` / `2.12 kB` gzip).

---

## 22. Master Audit Follow-Up: Admin Page Modularization, Shared Helpers & Bug Fixes
- **Extracted 5 focused components under `src/components/sections/admin/`**:
  - `AddPackSizeModal.jsx` (169 lines) — accessible pop-up modal (`useDialogBehavior`) for preset & custom pack sizes.
  - `CatalogPackSizesSection.jsx` (138 lines) — editable pack-size pricing grid with live `% OFF` badges.
  - `CatalogPreviewSidebar.jsx` (118 lines) — sticky storefront preview card & inline-confirmed delete panel.
  - `CategoryFormModal.jsx` (294 lines) — accessible create/edit category modal with image upload/library picker & visibility toggles.
  - `InventoryPreviewSidebar.jsx` (163 lines) — sticky batch preview gallery, utilization bar, margin summary & delete panel.
- **Reduced oversized page line counts**:
  - `AdminCatalogFormPage.jsx`: `1,139 → 815` lines (**-28.4%**)
  - `AdminCategoriesPage.jsx`: `852 → 626` lines (**-26.5%**)
  - `AdminInventoryFormPage.jsx`: `796 → 673` lines (**-15.5%**)
- **Consolidated shared utilities & constants** (`src/utils/adminHelpers.js`):
  - Added `slugify()` replacing 2 duplicate helper functions and 4 inline regex chains across `StoreContext.jsx`, `AdminCatalogFormPage.jsx`, and `AdminCategoriesPage.jsx`.
  - Added `BASE_CATALOG_CATEGORIES` and `CATEGORY_LABELS` replacing duplicate definitions across `ShopAllPage.jsx`, `AdminCatalogPage.jsx`, `AdminCatalogFormPage.jsx`, `AdminCategoriesPage.jsx`, and `AdminInventoryFormPage.jsx`.
- **High-severity bug fixes**:
  - `src/context/StoreContext.jsx`: Added missing `products` dependency to `updateProduct`'s `useCallback` deps to fix stale-closure duplicate slug validation.
  - `src/pages/AdminCatalogPage.jsx`: Passed dynamic `categoryLabels` into `exportCatalogCsv()` so custom categories export their display names instead of raw slugs.
- **Verification**: `npm run build` succeeded in **2.87s** (123 modules; `dist/` **1.8M**, `public/images/` **896K**), **26/26** Vite SSR route checks passed (exactly 1 `<h1>` per route), zero `console.*`/XSS/`fetchPriority` issues, **18/18** `/images/*` references valid, and zero missing `alt`/`width`/`height` attributes.

---

## Commit History (`origin/main`)

| Commit | Summary |
| --- | --- |
| `366fc5f` | Optimize frontend performance (WebP -95.4%), SEO, accessibility, and interactive box builder |
| `d6c350f` | Refine UI, replace quick-view modal with `/product/:id` route, add Flipkart-style reviews, avatars, and pagination |
| `dd3b723` | Upgrade admin dashboard with interactive chart, add `/admin/orders/:orderId` page, remove tracking page, and add `abhishek-changes.md` |
| `5868404` | Refactor oversized pages into reusable components and custom hooks (`useDialogBehavior`, `usePagination`, `Breadcrumb`, `QuantityStepper`, `AdminSidebar`, `AdminRevenueChart`, `ProductReviews`, `HomeBoxBuilder`) |
| `32fdc1d` | Refactor all 8 pages into 30 independent section components + shared `SectionHeading` (-67.1% page line count) |
| `f721e26` | Add `/admin/orders`, `/admin/customers`, `/admin/customers/:customerKey`, `/admin/customers/:customerKey/message`, avatars, and update `abhishek-changes.md` |
| `8f452af` | Add inventory CRUD with images, coupons page, shared `adminHelpers`, CSV hardening, and update `abhishek-changes.md` |
| `ba5037d` | Add catalog CRUD, pack size modal, inventory upgrades, categories page, and update `abhishek-changes.md` |
