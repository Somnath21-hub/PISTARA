import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import BrandLogo from './BrandLogo';

const QUICK_PROMPTS = [
  'Best almonds for daily use?',
  'Corporate Diwali quotes',
  'Talk to human support',
];

export default function FloatingSupport() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: 'Namaste! I can help you compare Mamra vs California almonds, pick festive hampers, apply coupons, or track your order.',
    },
  ]);
  const endRef = useRef(null);
  const replyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const replyTo = (query) => {
    const q = query.toLowerCase();
    let reply =
      'Thanks for asking! Our team can help with product recommendations, box customisation, or order tracking. Need a human specialist on WhatsApp?';
    if (q.includes('human') || q.includes('whatsapp') || q.includes('call')) {
      reply = 'Connecting you to a Pistara gifting specialist on WhatsApp (+91 98765 43210).';
    } else if (q.includes('corporate') || q.includes('diwali') || q.includes('bulk')) {
      reply =
        'For 25+ boxes we offer custom logo sleeves and 18–25% volume pricing. Visit Build Box or message us your quantity!';
    } else if (q.includes('almond') || q.includes('mamra')) {
      reply =
        'For daily soaking, our Kashmiri Mamra Almonds are rich in natural oils and crunch. Use PISTARA30 for up to 30% off!';
    } else if (q.includes('coupon') || q.includes('discount') || q.includes('offer')) {
      reply = 'Active codes: PISTARA30 (up to 30% off), FIRST150 (flat ₹150 off), and FESTIVE200 (₹200 off hampers).';
    } else if (q.includes('track') || q.includes('order')) {
      reply = 'Visit the Track Order page in the top announcement bar and enter your Order ID (e.g. VH-2026-88412).';
    }
    setMessages((prev) => [...prev, { id: Date.now() + 1, from: 'bot', text: reply }]);
  };

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: Date.now(), from: 'user', text: clean }]);
    setInput('');
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => replyTo(clean), 320);
  };

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[calc(100vw-2rem)] max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-light-primary text-light-on-primary p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                <BrandLogo variant="mark" className="w-9 h-9" />
                <span className="w-2.5 h-2.5 rounded-full bg-gold-accent border border-light-primary absolute -bottom-0.5 -right-0.5" />
              </div>
              <div>
                <p className="text-title-sm leading-tight">Pistara Concierge · 24×7 AI</p>
                <p className="text-body-sm text-light-on-primary-container">
                  Dry fruit guide, gifting &amp; order help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="text-light-on-primary/80 hover:text-light-on-primary p-1"
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="p-4 h-64 overflow-y-auto flex flex-col gap-3 text-body-sm bg-light-surface">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.from === 'user'
                    ? 'self-end bg-light-primary text-light-on-primary rounded-md p-2.5 max-w-[85%]'
                    : 'self-start bg-light-surface-container-low border border-light-outline-variant text-light-on-surface rounded-md p-3 max-w-[90%]'
                }
              >
                {m.text}
              </div>
            ))}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-label-sm hover:border-light-primary transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between text-label-sm">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="text-light-primary font-semibold hover:underline"
            >
              Contact &amp; FAQs →
            </Link>
            <Link
              to="/shipping-policy"
              onClick={() => setOpen(false)}
              className="text-light-on-surface-variant hover:text-light-primary"
            >
              Shipping Policy
            </Link>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-light-outline-variant flex items-center gap-2 bg-light-surface-container-lowest"
          >
            <input
              type="text"
              aria-label="Message Pistara Concierge"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about nuts, hampers, orders..."
              className="flex-1 rounded border border-light-outline-variant px-3 py-2 text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center hover:bg-light-primary-container shrink-0"
            >
              <Icon name="arrow_forward" className="text-title-sm" />
            </button>
          </form>
        </div>
      )}

      <div className="flex items-center gap-2">
        <a
          href="https://wa.me/919876543210"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-success text-on-success shadow-lg hover:opacity-95 transition-opacity"
        >
          <Icon name="chat" className="text-title-md" />
          <span className="hidden sm:inline text-label-md">WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Open 24x7 AI Support"
          className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-light-primary text-light-on-primary shadow-lg hover:bg-light-primary-container transition-colors duration-state-change"
        >
          <Icon name="support_agent" className="text-title-md text-gold-accent" />
          <span className="text-label-md">24×7 Help</span>
        </button>
      </div>
    </div>
  );
}
