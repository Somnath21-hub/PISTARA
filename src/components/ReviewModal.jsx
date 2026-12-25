import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/catalog';
import Icon from './Icon';

export default function ReviewModal() {
  const { reviewModalProduct, setReviewModalProduct, addReview } = useStore();
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [productId, setProductId] = useState('mamra');
  const [text, setText] = useState('');
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (reviewModalProduct) {
      setProductId(reviewModalProduct.product?.id || 'mamra');
      setRating(5);
      setTitle('');
      setText('');
    }
  }, [reviewModalProduct]);

  useEffect(() => {
    if (!reviewModalProduct) return;
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setReviewModalProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    };
  }, [reviewModalProduct, setReviewModalProduct]);

  if (!reviewModalProduct) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !text.trim()) return;
    const prod = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
    addReview({
      author: author.trim(),
      city: city.trim() || 'India',
      rating,
      title: title.trim(),
      text: text.trim(),
      productId: prod.id,
      productLabel: prod.name,
      productImage: prod.image,
    });
    setAuthor('');
    setCity('');
    setTitle('');
    setText('');
    setReviewModalProduct(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Write a review"
      onClick={(e) => {
        if (e.target === e.currentTarget) setReviewModalProduct(null);
      }}
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-lg w-full p-6 shadow-2xl relative">
        <button
          ref={closeBtnRef}
          type="button"
          onClick={() => setReviewModalProduct(null)}
          aria-label="Close review modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
        >
          <Icon name="close" />
        </button>

        <h3 className="font-headline text-headline-md text-light-on-surface">Write a Review</h3>
        <p className="text-body-sm text-light-on-surface-variant mt-1">
          Share your harvest experience with our community.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Your Name *</span>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Aarav Verma"
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Jaipur"
                className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Product</span>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-sm focus:border-light-primary"
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Rating</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  aria-pressed={star === rating}
                  className={`p-1 ${star <= rating ? 'text-gold-accent' : 'text-light-outline-variant'}`}
                >
                  <Icon name="star" filled={star <= rating} className="text-headline-sm" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Review Headline</span>
            <input
              type="text"
              value={title}
              maxLength={80}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fresh, crunchy & great packaging"
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Your Review *</span>
            <textarea
              required
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tell us about freshness, taste, packaging..."
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReviewModalProduct(null)}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-md hover:border-light-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
            >
              Submit Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
