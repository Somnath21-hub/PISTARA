import React, { useState } from 'react';

const EMPTY_ADDR = {
  label: 'Home',
  name: 'Ananya Sharma',
  flat: '',
  street: '',
  cityState: '',
  pin: '',
  phone: '+91 98201 44512',
};

export default function AccountAddressesSection({
  addresses,
  onAddAddress,
  onSetDefault,
  onDeleteAddress,
}) {
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [newAddr, setNewAddr] = useState(EMPTY_ADDR);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newAddr.flat.trim() || !newAddr.cityState.trim()) return;
    onAddAddress(newAddr);
    setNewAddr(EMPTY_ADDR);
    setShowAddAddr(false);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Saved Delivery Addresses
        </h2>
        <button
          type="button"
          onClick={() => setShowAddAddr((v) => !v)}
          className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
        >
          {showAddAddr ? 'Cancel' : '+ Add New Address'}
        </button>
      </div>

      {showAddAddr && (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Label</span>
            <select
              value={newAddr.label}
              onChange={(e) => setNewAddr((p) => ({ ...p, label: e.target.value }))}
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm bg-light-surface-container-lowest"
            >
              <option>Home</option>
              <option>Office</option>
              <option>Parents</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Full Name</span>
            <input
              type="text"
              required
              value={newAddr.name}
              onChange={(e) => setNewAddr((p) => ({ ...p, name: e.target.value }))}
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Flat / House No.</span>
            <input
              type="text"
              required
              value={newAddr.flat}
              onChange={(e) => setNewAddr((p) => ({ ...p, flat: e.target.value }))}
              placeholder="e.g. 12B, Lotus Apartments"
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Street &amp; Area</span>
            <input
              type="text"
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr((p) => ({ ...p, street: e.target.value }))}
              placeholder="e.g. Juhu Tara Road"
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">City &amp; State</span>
            <input
              type="text"
              required
              value={newAddr.cityState}
              onChange={(e) => setNewAddr((p) => ({ ...p, cityState: e.target.value }))}
              placeholder="e.g. Mumbai, Maharashtra"
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">PIN Code</span>
            <input
              type="text"
              required
              maxLength={6}
              value={newAddr.pin}
              onChange={(e) => setNewAddr((p) => ({ ...p, pin: e.target.value.replace(/\D/g, '') }))}
              placeholder="400049"
              className="rounded border border-light-outline-variant px-3 py-2 text-body-sm tabular-nums"
            />
          </label>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className={`bg-light-surface-container-lowest rounded-md p-5 flex flex-col justify-between gap-3 ${
              addr.isDefault
                ? 'border-2 border-light-primary'
                : 'border border-light-outline-variant'
            }`}
          >
            <div>
              <span
                className={`px-2 py-0.5 rounded text-label-sm font-semibold ${
                  addr.isDefault
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {addr.isDefault ? `Default · ${addr.label}` : addr.label}
              </span>
              <p className="text-title-md font-semibold mt-2">{addr.name}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-1">
                {addr.flat}, {addr.street}, {addr.cityState} — {addr.pin}
              </p>
              <p className="text-body-sm text-light-on-surface-variant mt-1 tabular-nums">
                {addr.phone}
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2 border-t border-light-outline-variant text-label-md">
              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => onSetDefault(addr.id)}
                  className="text-light-primary hover:underline font-medium"
                >
                  Set Default
                </button>
              )}
              <button
                type="button"
                onClick={() => onDeleteAddress(addr.id)}
                className="text-light-error hover:underline ml-auto"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
