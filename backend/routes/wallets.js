import { Router } from 'express';
import db from '../db/database.js';
import { validateWalletPayload, processTransaction, walletHealth } from '../services/ledgerEngine.js';
import { sanitize } from '../middleware/errorHandler.js';

const router = Router();

function mapWallet(row) {
  if (!row) return null;
  return {
    id: row.id,
    customerId: row.customer_id,
    balance: row.balance,
    autoDeductLimit: row.auto_deduct_limit,
    autoDeductEnabled: !!row.auto_deduct_enabled,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_date,
    lastActivity: row.last_activity,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapTransaction(row) {
  return {
    id: row.id,
    walletId: row.wallet_id,
    customerId: row.customer_id,
    date: row.transaction_date,
    description: row.description,
    type: row.type,
    amount: row.amount,
    status: row.status,
    balanceAfter: row.balance_after,
  };
}

router.get('/', (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    let rows = [...db.data.wallets];

    if (status && status !== 'all') {
      rows = rows.filter(w => w.status === status);
    }
    if (search) {
      const term = search.toLowerCase();
      rows = rows.filter(w => {
        const cust = db.data.customers.find(c => c.id === w.customer_id);
        return w.id.toLowerCase().includes(term)
          || (cust?.name || '').toLowerCase().includes(term)
          || (w.notes || '').toLowerCase().includes(term);
      });
    }

    rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const total = rows.length;
    const offset = (Number(page) - 1) * Number(limit);
    const paged = rows.slice(offset, offset + Number(limit));

    res.json({
      success: true,
      data: paged.map(mapWallet),
      pagination: { page: Number(page), limit: Number(limit), total },
    });
  } catch (err) { next(err); }
});

router.get('/:id/detail', (req, res, next) => {
  try {
    const wallet = db.data.wallets.find(w => w.id === req.params.id);
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found', code: 404 });
    }
    const customer = db.data.customers.find(c => c.id === wallet.customer_id);
    const transactions = db.data.orders
      .filter(o => o.wallet_id === req.params.id)
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));

    res.json({
      success: true,
      data: {
        wallet: mapWallet(wallet),
        customer: customer ? {
          id: customer.id, name: customer.name, mobile: customer.mobile,
          email: customer.email, city: customer.city, status: customer.status,
        } : null,
        transactions: transactions.map(mapTransaction),
        health: walletHealth(wallet.balance, wallet.auto_deduct_limit),
      },
    });
  } catch (err) { next(err); }
});

router.get('/:id', (req, res, next) => {
  try {
    const wallet = db.data.wallets.find(w => w.id === req.params.id);
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found', code: 404 });
    }
    res.json({ success: true, data: mapWallet(wallet) });
  } catch (err) { next(err); }
});

router.post('/', (req, res, next) => {
  try {
    const body = {
      customer_id: req.body.customerId || req.body.customer_id,
      balance: Number(req.body.balance),
      auto_deduct_limit: Number(req.body.autoDeductLimit || req.body.auto_deduct_limit),
      auto_deduct_enabled: req.body.autoDeductEnabled ?? req.body.auto_deduct_enabled ?? true,
      notes: sanitize(req.body.notes || ''),
    };

    const errors = validateWalletPayload(body);
    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors, code: 400 });
    }

    const customer = db.data.customers.find(c => c.id === body.customer_id);
    if (!customer) {
      return res.status(400).json({ success: false, message: 'Customer not found', code: 400 });
    }
    if (db.data.wallets.some(w => w.customer_id === body.customer_id)) {
      return res.status(400).json({ success: false, message: 'Customer already has a wallet', code: 400 });
    }

    const id = `W${String(db.data.wallets.length + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();

    const wallet = {
      id, customer_id: body.customer_id, balance: body.balance,
      auto_deduct_limit: body.auto_deduct_limit,
      auto_deduct_enabled: body.auto_deduct_enabled ? 1 : 0,
      status: 'active', notes: body.notes, created_date: today,
      last_activity: today, created_at: now, updated_at: now,
    };
    db.data.wallets.unshift(wallet);

    db.data.orders.unshift({
      id: `TX-${id}-001`, wallet_id: id, customer_id: body.customer_id,
      type: 'credit', amount: body.balance, description: 'Initial Deposit',
      status: 'completed', balance_after: body.balance,
      transaction_date: today, created_at: now,
    });

    db.persist();
    res.status(201).json({ success: true, data: mapWallet(wallet) });
  } catch (err) { next(err); }
});

router.put('/:id', (req, res, next) => {
  try {
    const idx = db.data.wallets.findIndex(w => w.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Wallet not found', code: 404 });
    }
    const wallet = db.data.wallets[idx];
    if (req.body.balance !== undefined) wallet.balance = Number(req.body.balance);
    if (req.body.autoDeductLimit !== undefined) wallet.auto_deduct_limit = Number(req.body.autoDeductLimit);
    if (req.body.auto_deduct_limit !== undefined) wallet.auto_deduct_limit = Number(req.body.auto_deduct_limit);
    if (req.body.autoDeductEnabled !== undefined) wallet.auto_deduct_enabled = req.body.autoDeductEnabled ? 1 : 0;
    if (req.body.notes !== undefined) wallet.notes = sanitize(req.body.notes);
    wallet.updated_at = new Date().toISOString();
    db.persist();
    res.json({ success: true, data: mapWallet(wallet) });
  } catch (err) { next(err); }
});

router.patch('/:id/status', (req, res, next) => {
  try {
    const { status } = req.body;
    const valid = ['active', 'inactive', 'archived', 'completed'];
    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status', code: 400 });
    }
    const wallet = db.data.wallets.find(w => w.id === req.params.id);
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found', code: 404 });
    }
    wallet.status = status;
    wallet.updated_at = new Date().toISOString();
    db.persist();
    res.json({ success: true, data: mapWallet(wallet) });
  } catch (err) { next(err); }
});

router.post('/:id/transact', (req, res, next) => {
  try {
    const wallet = db.data.wallets.find(w => w.id === req.params.id);
    if (!wallet) {
      return res.status(404).json({ success: false, message: 'Wallet not found', code: 404 });
    }

    const type = req.body.type;
    const amount = Number(req.body.amount);
    const description = sanitize(req.body.description || '');

    if (!['credit', 'debit'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid transaction type', code: 400 });
    }
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount', code: 400 });
    }

    const txCount = db.data.orders.filter(o => o.wallet_id === req.params.id).length;
    const result = processTransaction({ wallet, type, amount, description, txCount });

    if (!result.success) {
      return res.status(400).json({ success: false, message: result.error, code: 400 });
    }

    const now = new Date().toISOString();
    db.data.orders.unshift({ ...result.transaction, created_at: now });
    wallet.balance = result.newBalance;
    wallet.last_activity = result.transaction.transaction_date;
    wallet.updated_at = now;
    db.persist();

    res.json({
      success: true,
      data: {
        transaction: mapTransaction(result.transaction),
        newBalance: result.newBalance,
        warnings: result.warnings,
      },
    });
  } catch (err) { next(err); }
});

export default router;
