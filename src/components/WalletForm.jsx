import React, { useState } from 'react';
import { CheckCircle, ChevronDown, IndianRupee, User, StickyNote, Zap } from 'lucide-react';
import {
  validateWalletForm, walletHealth, fmt, getInitials, avatarColor,
} from '../utils/ledgerEngine';

export default function WalletForm({ customers, wallets, onSubmit }) {
  const [form, setForm] = useState({
    customerId: '',
    balance: '',
    autoDeductLimit: '',
    autoDeductEnabled: true,
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [created, setCreated]   = useState(null);

  // Customers that do NOT yet have a wallet
  const existingWalletCustIds = wallets.map(w => w.customerId);
  const eligibleCustomers = customers.filter(
    c => c.status !== 'blocked' && !existingWalletCustIds.includes(c.id)
  );

  const selected = customers.find(c => c.id === form.customerId);

  function handleChange(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: undefined }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validateWalletForm(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setTimeout(() => {
      const newWallet = {
        id: `W${String(wallets.length + 1).padStart(3, '0')}`,
        customerId: form.customerId,
        balance: Number(form.balance),
        autoDeductLimit: Number(form.autoDeductLimit),
        autoDeductEnabled: form.autoDeductEnabled,
        notes: form.notes,
        createdAt: new Date().toISOString().split('T')[0],
        lastActivity: new Date().toISOString().split('T')[0],
      };
      onSubmit(newWallet, selected);
      setCreated({ wallet: newWallet, customer: selected });
      setLoading(false);
      setSuccess(true);
    }, 1200);
  }

  function handleReset() {
    setForm({ customerId: '', balance: '', autoDeductLimit: '', autoDeductEnabled: true, notes: '' });
    setErrors({});
    setSuccess(false);
    setCreated(null);
  }

  if (success && created) {
    const health = walletHealth(created.wallet.balance, created.wallet.autoDeductLimit);
    return (
      <div className="glass-card" style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className="success-screen">
          <div className="success-ring">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <polyline
                points="10,24 20,34 38,14"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="success-check"
              />
            </svg>
          </div>
          <div className="success-title">Wallet Created!</div>
          <div className="success-subtitle">
            A prepaid travel wallet has been successfully created for{' '}
            <strong style={{ color: 'var(--brand-primary)' }}>{created.customer?.name}</strong>.
          </div>

          {/* Summary Card */}
          <div
            className="glass-card"
            style={{ width: '100%', padding: '24px', marginTop: '24px', textAlign: 'left' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
              <div
                style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: avatarColor(created.customer?.name || 'A'),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 18, color: 'white',
                }}
              >
                {getInitials(created.customer?.name || 'A')}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{created.customer?.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{created.wallet.id} · {created.customer?.city}</div>
              </div>
            </div>
            {[
              ['Initial Balance',      fmt(created.wallet.balance)],
              ['Auto-Deduct Limit',    fmt(created.wallet.autoDeductLimit)],
              ['Auto-Deduction',       created.wallet.autoDeductEnabled ? '✓ Enabled' : '✗ Disabled'],
              ['Wallet Health',        health.label],
            ].map(([label, val]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{val}</span>
              </div>
            ))}
            {created.wallet.notes && (
              <div style={{ marginTop: '12px', padding: '10px 12px', background: 'var(--glass-bg)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                📝 {created.wallet.notes}
              </div>
            )}
          </div>

          <button
            id="create-another-wallet-btn"
            className="btn btn-primary"
            style={{ marginTop: '24px' }}
            onClick={handleReset}
          >
            Create Another Wallet
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ maxWidth: 720, margin: '0 auto', padding: '32px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: 'Outfit', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>
          New Wallet Entry
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
          Create a prepaid travel wallet for a customer. All fields marked are required.
        </p>
      </div>

      <form onSubmit={handleSubmit} id="wallet-form" noValidate>
        {/* Customer Selection */}
        <div className="form-group">
          <label className="form-label" htmlFor="form-customer">
            <User size={12} style={{ marginRight: 4 }} />
            Customer
          </label>
          <div style={{ position: 'relative' }}>
            <select
              id="form-customer"
              className={`form-select${errors.customerId ? ' error' : ''}`}
              value={form.customerId}
              onChange={e => handleChange('customerId', e.target.value)}
            >
              <option value="">— Select a customer —</option>
              {eligibleCustomers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.mobile} · {c.city}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              style={{
                position: 'absolute', right: 14, top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)', pointerEvents: 'none',
              }}
            />
          </div>
          {errors.customerId && <div className="form-error">{errors.customerId}</div>}
          {eligibleCustomers.length === 0 && (
            <div className="form-error">All active customers already have wallets.</div>
          )}
        </div>

        {/* Preview selected customer */}
        {selected && (
          <div
            className="glass-card"
            style={{ padding: '14px 18px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '14px', animation: 'scaleIn 0.3s ease both' }}
          >
            <div
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: avatarColor(selected.name),
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: 'white',
              }}
            >
              {getInitials(selected.name)}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{selected.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selected.email} · {selected.city}</div>
            </div>
            <div
              className={`badge badge-${selected.status}`}
              style={{ marginLeft: 'auto' }}
            >
              {selected.status}
            </div>
          </div>
        )}

        {/* Balance & Auto-Deduct */}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label" htmlFor="form-balance">
              <IndianRupee size={12} style={{ marginRight: 4 }} />
              Initial Balance (₹)
            </label>
            <input
              id="form-balance"
              type="number"
              min="1"
              className={`form-input${errors.balance ? ' error' : ''}`}
              placeholder="e.g. 50000"
              value={form.balance}
              onChange={e => handleChange('balance', e.target.value)}
            />
            {errors.balance && <div className="form-error">{errors.balance}</div>}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="form-limit">
              <Zap size={12} style={{ marginRight: 4 }} />
              Auto-Deduction Limit (₹)
            </label>
            <input
              id="form-limit"
              type="number"
              min="1"
              className={`form-input${errors.autoDeductLimit ? ' error' : ''}`}
              placeholder="e.g. 5000"
              value={form.autoDeductLimit}
              onChange={e => handleChange('autoDeductLimit', e.target.value)}
            />
            {errors.autoDeductLimit && <div className="form-error">{errors.autoDeductLimit}</div>}
          </div>
        </div>

        {/* Balance health preview */}
        {form.balance && form.autoDeductLimit && !errors.balance && !errors.autoDeductLimit && (
          <div
            className="glass-card"
            style={{ padding: '12px 16px', marginBottom: '24px', display: 'flex', gap: '10px', alignItems: 'center', animation: 'fadeIn 0.3s ease both' }}
          >
            {(() => {
              const h = walletHealth(Number(form.balance), Number(form.autoDeductLimit));
              return (
                <>
                  <span style={{ fontSize: 18 }}>
                    {h.level === 'healthy' ? '💚' : h.level === 'moderate' ? '🟡' : '🔴'}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: h.color }}>{h.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Balance covers {Math.floor(Number(form.balance) / Number(form.autoDeductLimit))} auto-deduction cycles
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* Auto-Deduction Toggle */}
        <div className="form-group">
          <div className="toggle-wrapper">
            <label className="toggle" htmlFor="form-auto-deduct">
              <input
                id="form-auto-deduct"
                type="checkbox"
                checked={form.autoDeductEnabled}
                onChange={e => handleChange('autoDeductEnabled', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
            <span className="toggle-label">
              <strong>Auto-Deduction {form.autoDeductEnabled ? 'Enabled' : 'Disabled'}</strong>
              {' '}— Automatically deduct the scheduled amount from the wallet balance.
            </span>
          </div>
        </div>

        {/* Notes */}
        <div className="form-group">
          <label className="form-label" htmlFor="form-notes">
            <StickyNote size={12} style={{ marginRight: 4 }} />
            Notes (optional)
          </label>
          <textarea
            id="form-notes"
            className="form-textarea"
            placeholder="e.g. Family tour package, preferred destinations, special requirements..."
            value={form.notes}
            onChange={e => handleChange('notes', e.target.value)}
          />
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button
            type="button"
            id="form-reset-btn"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            Reset
          </button>
          <button
            type="submit"
            id="form-submit-btn"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Creating Wallet…
              </>
            ) : (
              <>
                <CheckCircle size={16} />
                Create Wallet
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
