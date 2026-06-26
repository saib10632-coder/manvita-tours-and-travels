import { Router } from 'express';
import db from '../db/database.js';
import { getWalletAlerts } from '../services/ledgerEngine.js';

const router = Router();

router.get('/summary', (_req, res, next) => {
  try {
    const wallets = db.data.wallets;
    const customers = db.data.customers;
    const txCount = db.data.orders.length;

    const activeCustomers = customers.filter(c => c.status === 'active').length;
    const totalBalance = wallets.reduce((s, w) => s + w.balance, 0);
    const lowBalance = wallets.filter(w => w.balance < w.auto_deduct_limit).length;

    const thisMonth = new Date().getMonth();
    const monthlyRevenue = db.data.orders
      .filter(o => o.type === 'debit' && new Date(o.transaction_date).getMonth() === thisMonth)
      .reduce((s, o) => s + o.amount, 0);

    const alerts = getWalletAlerts(wallets, customers);

    res.json({
      success: true,
      data: {
        activeCustomers, totalBalance, totalTransactions: txCount,
        lowBalanceWallets: lowBalance, monthlyRevenue,
        walletCount: wallets.length, alertCount: alerts.length, alerts,
      },
    });
  } catch (err) { next(err); }
});

export default router;
