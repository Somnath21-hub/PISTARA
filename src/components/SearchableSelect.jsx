import React, { useState, useRef, useEffect, useMemo } from 'react';
import Icon from './Icon';

/**
 * Accessible searchable dropdown with thumbnails and optional custom-value support.
 */
export default function SearchableSelect({
  id,
  label,
  options = [],
  value = '',
  placeholder = 'Search or select...',
  onSelect,
  onClear,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q)) ||
        (opt.keywords && opt.keywords.toLowerCase().includes(q))
    );
  }, [options, search]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [search, open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value) || null;

  const choose = (opt) => {
    onSelect?.(opt);
    setSearch('');
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[highlightIdx]) {
      e.preventDefault();
      choose(filtered[highlightIdx]);
    }
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-label-md font-medium text-light-on-surface">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <Icon
          name="search"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant text-title-sm pointer-events-none"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          autoComplete="off"
          value={open ? search : selectedOption ? selectedOption.label : search}
          placeholder={selectedOption ? selectedOption.label : placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-9 pr-16 py-2.5 text-body-sm text-light-on-surface focus:border-light-primary transition-colors"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {selectedOption && onClear && (
            <button
              type="button"
              aria-label="Clear selected product"
              onClick={() => {
                onClear();
                setSearch('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded text-light-on-surface-variant hover:text-light-error transition-colors"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-label="Toggle product list"
            onClick={() => {
              setOpen((v) => !v);
              if (!open) inputRef.current?.focus();
            }}
            className="p-1 rounded text-light-on-surface-variant hover:text-light-primary transition-colors"
          >
            <Icon name={open ? 'expand_less' : 'expand_more'} className="text-[18px]" />
          </button>
        </div>
      </div>

      {open && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="absolute top-full left-0 right-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest shadow-lg py-1"
        >
          {filtered.length === 0 ? (
            <li className="px-3.5 py-3 text-body-sm text-light-on-surface-variant">
              No matching catalog product. You can enter custom details below.
            </li>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightIdx;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => choose(opt)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-colors ${
                      isHighlighted
                        ? 'bg-light-secondary-container/50'
                        : isSelected
                        ? 'bg-light-surface-container-low'
                        : 'hover:bg-light-surface-container-low'
                    }`}
                  >
                    {opt.image && (
                      <img
                        src={opt.image}
                        alt=""
                        width={36}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="w-9 h-9 rounded object-cover border border-light-outline-variant shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="block text-body-sm font-semibold text-light-on-surface truncate">
                        {opt.label}
                      </span>
                      {opt.sublabel && (
                        <span className="block text-label-sm text-light-on-surface-variant truncate">
                          {opt.sublabel}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Icon name="check" className="text-title-sm text-light-primary shrink-0" />
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
