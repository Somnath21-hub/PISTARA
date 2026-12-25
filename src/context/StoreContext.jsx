import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { formatTimestamp } from '../utils/adminHelpers';
import {
  PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_REVIEWS,
  INITIAL_ORDERS,
  INITIAL_INVENTORY,
  INITIAL_ADDRESSES,
  INITIAL_SUBSCRIPTIONS,
} from '../data/catalog';

const StoreContext = createContext(null);

const DEFAULT_CART = [
  {
    key: 'mamra-250g',
    productId: 'mamra',
    name: 'Kashmiri Mamra Almonds (250g)',
    weight: '250g',
    price: 649,
    qty: 1,
    image: '/images/almonds.webp',
  },
  {
    key: 'kaju-250g',
    productId: 'kaju',
    name: 'W180 Goan Whole Cashews (250g)',
    weight: '250g',
    price: 599,
    qty: 1,
    image: '/images/cashews.webp',
  },
];

function normalizeImagePaths(data) {
  if (!data) return data;
  if (typeof data === 'string') {
    return data.replace(/\/images\/([a-zA-Z0-9_-]+)\.(png|jpg)/g, '/images/$1.webp');
  }
  if (Array.isArray(data)) return data.map(normalizeImagePaths);
  if (typeof data === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(data)) {
      out[k] = normalizeImagePaths(v);
    }
    return out;
  }
  return data;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? normalizeImagePaths(JSON.parse(raw)) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage('pistara_cart', DEFAULT_CART));
  const [wishlist, setWishlist] = useState(() => readStorage('pistara_wishlist', ['mamra', 'pista']));
  const [appliedCoupon, setAppliedCoupon] = useState(() => readStorage('pistara_coupon', null));
  const [orders, setOrders] = useState(() => readStorage('pistara_orders', INITIAL_ORDERS));
  const [reviews, setReviews] = useState(() => {
    const saved = readStorage('pistara_reviews', null);
    if (!Array.isArray(saved) || saved.length === 0) return INITIAL_REVIEWS;
    const initMap = new Map(INITIAL_REVIEWS.map((r) => [r.id, r]));
    const merged = saved.map((r) => (initMap.has(r.id) ? { ...initMap.get(r.id), ...r, avatar: r.avatar || initMap.get(r.id).avatar, title: r.title || initMap.get(r.id).title, helpful: r.helpful ?? initMap.get(r.id).helpful, notHelpful: r.notHelpful ?? initMap.get(r.id).notHelpful, packSize: r.packSize || initMap.get(r.id).packSize } : r));
    const savedIds = new Set(merged.map((r) => r.id));
    for (const seed of INITIAL_REVIEWS) {
      if (!savedIds.has(seed.id)) merged.push(seed);
    }
    return merged;
  });
  const [coupons, setCoupons] = useState(() => readStorage('pistara_coupons', INITIAL_COUPONS));
  const [inventory, setInventory] = useState(() => readStorage('pistara_inventory', INITIAL_INVENTORY));
  const [addresses, setAddresses] = useState(() => readStorage('pistara_addresses', INITIAL_ADDRESSES));
  const [subscriptions, setSubscriptions] = useState(() => readStorage('pistara_subs', INITIAL_SUBSCRIPTIONS));
  const [recentSearches, setRecentSearches] = useState(() =>
    readStorage('pistara_recent_searches', ['Mamra', 'Cashews', 'Dates'])
  );
  const [recentlyViewed, setRecentlyViewed] = useState(() =>
    readStorage('pistara_recently_viewed', ['mamra', 'kaju', 'pista'])
  );
  const [customerMessages, setCustomerMessages] = useState(() =>
    readStorage('pistara_customer_messages', [])
  );

  // Ephemeral UI state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [reviewModalProduct, setReviewModalProduct] = useState(null); // null or { open: true, product }
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const didMountRef = useRef(false);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_cart', JSON.stringify(cart)); } catch {}
  }, [cart]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_wishlist', JSON.stringify(wishlist)); } catch {}
  }, [wishlist]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_coupon', JSON.stringify(appliedCoupon)); } catch {}
  }, [appliedCoupon]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_orders', JSON.stringify(orders)); } catch {}
  }, [orders]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_reviews', JSON.stringify(reviews)); } catch {}
  }, [reviews]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_coupons', JSON.stringify(coupons)); } catch {}
  }, [coupons]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_inventory', JSON.stringify(inventory)); } catch {}
  }, [inventory]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_addresses', JSON.stringify(addresses)); } catch {}
  }, [addresses]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_subs', JSON.stringify(subscriptions)); } catch {}
  }, [subscriptions]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_recent_searches', JSON.stringify(recentSearches)); } catch {}
  }, [recentSearches]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_recently_viewed', JSON.stringify(recentlyViewed)); } catch {}
  }, [recentlyViewed]);
  useEffect(() => {
    if (!didMountRef.current) return;
    try { localStorage.setItem('pistara_customer_messages', JSON.stringify(customerMessages)); } catch {}
  }, [customerMessages]);

  useEffect(() => {
    didMountRef.current = true;
  }, []);

  const showToast = useCallback((message, variant = 'success') => {
    setToast({ message, variant, id: Date.now() });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const addToCart = useCallback(
    (item, quantity = 1, openDrawer = false) => {
      const key = item.key || `${item.name}-${item.price}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + quantity } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: item.productId || null,
            name: item.name,
            weight: item.weight || '',
            price: item.price,
            qty: quantity,
            image: item.image,
            meta: item.meta || '',
          },
        ];
      });
      showToast(`Added "${item.name}" to bag`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((i) => i.key !== key));
      showToast('Item removed from bag');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const applyCouponCode = useCallback(
    (rawCode, openDrawer = false) => {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code) {
        showToast('Please enter a coupon code', 'warning');
        return { ok: false, message: 'Enter a valid coupon code.' };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
      if (!found) {
        showToast(`Coupon "${code}" is invalid or inactive`, 'error');
        return { ok: false, message: `Coupon "${code}" is invalid or paused.` };
      }
      setAppliedCoupon({ code: found.code, discount: found.discount });
      showToast(`Applied ${found.code} (-₹${found.discount})`);
      if (openDrawer) setIsCartOpen(true);
      return { ok: true, coupon: found };
    },
    [coupons, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  }, [showToast]);

  const copyCoupon = useCallback(
    (code) => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      showToast(`Coupon ${code} copied!`);
    },
    [showToast]
  );

  const addRecentSearch = useCallback((term) => {
    const clean = (term || '').trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const markRecentlyViewed = useCallback((productId) => {
    if (!productId) return;
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 4));
  }, []);

  const placeOrder = useCallback(
    ({ customer, phone, address, addressLabel, paymentMethod, shippingFee, paymentStatus }) => {
      const id = `VH-2026-${Math.floor(88500 + Math.random() * 1400)}`;
      const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
      const total = Math.max(0, subtotal - discount + shippingFee);
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase();

      const newOrder = {
        id,
        date: dateStr,
        time: timeStr,
        customer,
        city: address.split(',').slice(-2, -1)[0]?.trim() || 'Mumbai',
        phone,
        addressLabel: addressLabel || 'Home',
        address,
        paymentMethod,
        paymentStatus: paymentStatus || (paymentMethod === 'COD' ? 'COD (+₹49)' : `PAID (${paymentMethod})`),
        fulfillmentStatus: 'Order Placed',
        adminStatus: 'Packing',
        awb: `${Math.floor(7894500000 + Math.random() * 999999)}`,
        courier: 'BlueDart Air Express',
        eta: 'Expected in 2 business days · By 6:00 PM',
        subtotal,
        discount,
        shipping: shippingFee,
        total,
        couponCode: appliedCoupon?.code || null,
        items: cart.map((i) => ({ name: i.name, price: i.price, qty: i.qty, image: i.image })),
      };

      setOrders((prev) => [newOrder, ...prev]);
      if (appliedCoupon?.code) {
        setCoupons((prev) =>
          prev.map((c) => (c.code === appliedCoupon.code ? { ...c, uses: c.uses + 1 } : c))
        );
      }
      setCart([]);
      setAppliedCoupon(null);
      showToast(`Order #${id} confirmed!`);
      return newOrder;
    },
    [cart, appliedCoupon, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId, adminStatus) => {
      const mapFulfillment = {
        Packing: 'Hand-Packed',
        Dispatched: 'In Transit',
        Delivered: 'Delivered',
      };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, adminStatus, fulfillmentStatus: mapFulfillment[adminStatus] || adminStatus }
            : o
        )
      );
      showToast(`Order #${orderId} updated to ${adminStatus}`);
    },
    [showToast]
  );

  const updateOrderDispatch = useCallback(
    (orderId, { adminStatus, courier, awb, eta, deliveryOutcome, deliveryNote }) => {
      const mapFulfillment = {
        Packing: 'Hand-Packed',
        Dispatched: 'In Transit',
        Delivered: deliveryOutcome === 'failed' ? 'Delivery Failed' : 'Delivered',
      };
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                adminStatus: adminStatus || o.adminStatus,
                fulfillmentStatus: mapFulfillment[adminStatus || o.adminStatus] || o.fulfillmentStatus,
                courier: courier !== undefined ? courier.trim() || o.courier : o.courier,
                awb: awb !== undefined ? awb.trim() || o.awb : o.awb,
                eta: eta !== undefined ? eta.trim() || o.eta : o.eta,
                deliveryOutcome: deliveryOutcome !== undefined ? deliveryOutcome : o.deliveryOutcome,
                deliveryNote: deliveryNote !== undefined ? deliveryNote.trim() : o.deliveryNote,
              }
            : o
        )
      );
      showToast(`Order #${orderId} updated`);
    },
    [showToast]
  );

  const addReview = useCallback(
    ({ author, city, rating, title, text, productId, productLabel, productImage, packSize }) => {
      const newRev = {
        id: `rev-${Date.now()}`,
        productId: productId || 'mamra',
        author,
        avatar: '/images/avatar-m1.svg',
        city: city || 'India',
        rating: Number(rating) || 5,
        title: title || '',
        text,
        productLabel: productLabel || 'Kashmiri Mamra Almonds',
        packSize: packSize || '250g',
        productImage: productImage || '/images/almonds.webp',
        verified: true,
        helpful: 0,
        notHelpful: 0,
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      setReviews((prev) => [newRev, ...prev]);
      showToast('Thank you! Your review has been published.');
    },
    [showToast]
  );

  const toggleSubscriptionStatus = useCallback(
    (subId) => {
      setSubscriptions((prev) =>
        prev.map((s) => {
          if (s.id !== subId) return s;
          const nextStatus = s.status === 'active' ? 'paused' : 'active';
          showToast(nextStatus === 'active' ? `Resumed "${s.name}"` : `Paused "${s.name}"`);
          return { ...s, status: nextStatus };
        })
      );
    },
    [showToast]
  );

  const skipNextSubscription = useCallback(
    (subId) => {
      setSubscriptions((prev) =>
        prev.map((s) => {
          if (s.id !== subId) return s;
          showToast(`Skipped next dispatch for "${s.name}"`);
          return { ...s, nextDispatch: '04 Feb 2027' };
        })
      );
    },
    [showToast]
  );

  const addSubscriptionPlan = useCallback(
    (freqLabel) => {
      const discountPct = freqLabel.includes('15%') ? '15% Off' : freqLabel.includes('12%') ? '12% Off' : '10% Off';
      const price = freqLabel.includes('15%') ? 1274 : freqLabel.includes('12%') ? 1319 : 1349;
      const newSub = {
        id: `sub-${Date.now()}`,
        name: 'Daily Family Wellness Pack',
        frequency: freqLabel.split('(')[0].trim(),
        discountLabel: discountPct,
        nextDispatch: '15 Jan 2027',
        price,
        saved: 1499 - price,
        image: '/images/hero-brass-bowls.webp',
        status: 'active',
      };
      setSubscriptions((prev) => [newSub, ...prev]);
      showToast(`Subscription plan (${freqLabel}) added!`);
    },
    [showToast]
  );

  const addAddress = useCallback(
    (addr) => {
      const created = {
        ...addr,
        id: `addr-${Date.now()}`,
        isDefault: addresses.length === 0,
      };
      setAddresses((prev) => [...prev, created]);
      showToast(`Saved "${addr.label}" address`);
    },
    [addresses.length, showToast]
  );

  const setDefaultAddress = useCallback(
    (addrId) => {
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === addrId })));
      showToast('Default delivery address updated');
    },
    [showToast]
  );

  const deleteAddress = useCallback(
    (addrId) => {
      setAddresses((prev) => prev.filter((a) => a.id !== addrId));
      showToast('Address removed');
    },
    [showToast]
  );

  const adjustInventory = useCallback((invId, delta, note = '') => {
    const numDelta = Number(delta);
    if (!Number.isFinite(numDelta) || numDelta === 0) return;
    const nowLabel = formatTimestamp();
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== invId) return item;
        const nextStock = Math.max(0, Math.min(Math.round(item.maxKg * 1.5), item.stockKg + numDelta));
        const actualDelta = nextStock - item.stockKg;
        if (actualDelta === 0) return item;
        const entry = {
          id: `log-${Date.now()}`,
          action: actualDelta > 0 ? `+${actualDelta} kg restocked` : `${actualDelta} kg deducted`,
          note: note.trim(),
          stockAfter: nextStock,
          at: nowLabel,
        };
        return {
          ...item,
          stockKg: nextStock,
          updatedAt: nowLabel,
          history: [entry, ...(item.history || [])].slice(0, 25),
        };
      })
    );
  }, []);

  const createInventoryItem = useCallback(
    ({ name, batch, image = '', stockKg, maxKg, category = '', origin = '', reorderPoint = 25, notes = '' }) => {
      const cleanName = name.trim();
      const cleanBatch = batch.trim().toUpperCase();
      if (!cleanName || !cleanBatch) return null;
      const nowLabel = formatTimestamp();
      const stockNum = Math.max(0, Number(stockKg) || 0);
      const maxNum = Math.max(stockNum, Number(maxKg) || 100);
      const created = {
        id: `inv-${Date.now()}`,
        name: cleanName,
        batch: cleanBatch,
        image: image.trim(),
        stockKg: stockNum,
        maxKg: maxNum,
        reorderPoint: Math.max(1, Number(reorderPoint) || 25),
        category: category.trim(),
        origin: origin.trim(),
        notes: notes.trim(),
        updatedAt: nowLabel,
        history: [
          {
            id: `log-${Date.now()}`,
            action: `Batch created (${stockNum} kg)`,
            note: notes.trim() || 'Initial batch entry',
            stockAfter: stockNum,
            at: nowLabel,
          },
        ],
      };
      setInventory((prev) => [created, ...prev]);
      showToast(`Created inventory batch ${cleanBatch}`);
      return created;
    },
    [showToast]
  );

  const updateInventoryItem = useCallback(
    (invId, { name, batch, image = '', stockKg, maxKg, category = '', origin = '', reorderPoint = 25, notes = '' }) => {
      const cleanName = name.trim();
      const cleanBatch = batch.trim().toUpperCase();
      if (!cleanName || !cleanBatch) return false;
      const nowLabel = formatTimestamp();
      const stockNum = Math.max(0, Number(stockKg) || 0);
      const maxNum = Math.max(1, Number(maxKg) || 100);
      setInventory((prev) =>
        prev.map((item) => {
          if (item.id !== invId) return item;
          const entry = {
            id: `log-${Date.now()}`,
            action: 'Batch details updated',
            note: item.stockKg !== stockNum ? `Stock adjusted from ${item.stockKg} kg to ${stockNum} kg` : 'Metadata updated',
            stockAfter: stockNum,
            at: nowLabel,
          };
          return {
            ...item,
            name: cleanName,
            batch: cleanBatch,
            image: image.trim(),
            stockKg: stockNum,
            maxKg: maxNum,
            reorderPoint: Math.max(1, Number(reorderPoint) || 25),
            category: category.trim(),
            origin: origin.trim(),
            notes: notes.trim(),
            updatedAt: nowLabel,
            history: [entry, ...(item.history || [])].slice(0, 25),
          };
        })
      );
      showToast(`Updated batch ${cleanBatch}`);
      return true;
    },
    [showToast]
  );

  const deleteInventoryItem = useCallback(
    (invId) => {
      const target = inventory.find((i) => i.id === invId);
      setInventory((prev) => prev.filter((item) => item.id !== invId));
      showToast(target ? `Deleted batch ${target.batch}` : 'Inventory batch deleted');
    },
    [inventory, showToast]
  );

  const toggleCouponActive = useCallback(
    (code) => {
      setCoupons((prev) =>
        prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c))
      );
      showToast(`Updated status for coupon ${code}`);
    },
    [showToast]
  );

  const createCoupon = useCallback(
    ({ code, discount, title }) => {
      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode) return false;
      if (coupons.some((c) => c.code === cleanCode)) {
        showToast(`Coupon ${cleanCode} already exists`, 'warning');
        return false;
      }
      setCoupons((prev) => [
        {
          code: cleanCode,
          badge: `FLAT ₹${discount}`,
          expiry: 'Active',
          title: title || `${cleanCode} Offer`,
          description: `Flat ₹${discount} off on Pistara orders.`,
          discount: Number(discount) || 100,
          minOrder: 0,
          uses: 0,
          active: true,
          adminSubtitle: title || `Flat ₹${discount} Off`,
        },
        ...prev,
      ]);
      showToast(`Created coupon ${cleanCode}`);
      return true;
    },
    [coupons, showToast]
  );

  const sendCustomerMessage = useCallback(
    ({ customerKey, customerName, channel, subject = '', body }) => {
      const entry = {
        id: `msg-${Date.now()}`,
        customerKey,
        customerName,
        channel,
        subject: subject.trim(),
        body: body.trim(),
        sentAt: formatTimestamp(),
        status: 'Logged',
      };
      setCustomerMessages((prev) => [entry, ...prev]);
      showToast(`Message logged for ${customerName} (${channel})`);
      return entry;
    },
    [showToast]
  );

  // Derived cart totals
  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
    const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
    const gstIncluded = Math.round((subtotal - discount) * 0.05);
    const total = Math.max(0, subtotal - discount + shipping);
    const freeShipRemaining = Math.max(0, 999 - subtotal);
    return { itemCount, subtotal, discount, shipping, gstIncluded, total, freeShipRemaining };
  }, [cart, appliedCoupon]);

  const wishlistProducts = useMemo(
    () => wishlist.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean),
    [wishlist]
  );

  const value = useMemo(
    () => ({
      cart,
      cartSummary,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlist,
      wishlistProducts,
      toggleWishlist,
      appliedCoupon,
      applyCouponCode,
      removeCoupon,
      copyCoupon,
      coupons,
      toggleCouponActive,
      createCoupon,
      orders,
      placeOrder,
      updateOrderStatus,
      updateOrderDispatch,
      reviews,
      addReview,
      inventory,
      adjustInventory,
      createInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      addresses,
      addAddress,
      setDefaultAddress,
      deleteAddress,
      subscriptions,
      toggleSubscriptionStatus,
      skipNextSubscription,
      addSubscriptionPlan,
      recentSearches,
      addRecentSearch,
      recentlyViewed,
      markRecentlyViewed,
      customerMessages,
      sendCustomerMessage,
      isCartOpen,
      setIsCartOpen,
      isWishlistOpen,
      setIsWishlistOpen,
      reviewModalProduct,
      setReviewModalProduct,
      toast,
      showToast,
    }),
    [
      cart,
      cartSummary,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlist,
      wishlistProducts,
      toggleWishlist,
      appliedCoupon,
      applyCouponCode,
      removeCoupon,
      copyCoupon,
      coupons,
      toggleCouponActive,
      createCoupon,
      orders,
      placeOrder,
      updateOrderStatus,
      updateOrderDispatch,
      reviews,
      addReview,
      inventory,
      adjustInventory,
      createInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      addresses,
      addAddress,
      setDefaultAddress,
      deleteAddress,
      subscriptions,
      toggleSubscriptionStatus,
      skipNextSubscription,
      addSubscriptionPlan,
      recentSearches,
      addRecentSearch,
      recentlyViewed,
      markRecentlyViewed,
      customerMessages,
      sendCustomerMessage,
      isCartOpen,
      isWishlistOpen,
      reviewModalProduct,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
