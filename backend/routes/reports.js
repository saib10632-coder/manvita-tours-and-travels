import { Router } from 'express';
import db from '../db/database.js';
import { walletHealth } from '../services/ledgerEngine.js';

const router = Router();

router.get('/summary', (req, res, next) => {
  try {
    const { from, to } = req.query;
    const wallets = db.data.wallets;
    const customers = db.data.customers;

    const statusCounts = {};
    wallets.forEach(w => { statusCounts[w.status] = (statusCounts[w.status] || 0) + 1; });

    let transactions = [...db.data.orders];
    if (from && to) {
      transactions = transactions.filter(o => o.transaction_date >= from && o.transaction_date <= to);
    }

    const credits = transactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
    const debits = transactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);

    const healthDistribution = { healthy: 0, moderate: 0, low: 0, critical: 0 };
    wallets.forEach(w => {
      healthDistribution[walletHealth(w.balance, w.auto_deduct_limit).level]++;
    });

    const byDate = {};
    db.data.orders.forEach(o => {
      if (!byDate[o.transaction_date]) byDate[o.transaction_date] = { date: o.transaction_date, credits: 0, debits: 0 };
      if (o.type === 'credit') byDate[o.transaction_date].credits += o.amount;
      else byDate[o.transaction_date].debits += o.amount;
    });
    const timeSeries = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);

    res.json({
      success: true,
      data: {
        totals: {
          wallets: wallets.length, customers: customers.length,
          transactions: transactions.length,
          totalBalance: wallets.reduce((s, w) => s + w.balance, 0),
          totalCredits: credits, totalDebits: debits,
        },
        statusCounts: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
        healthDistribution,
        timeSeries,
      },
    });
  } catch (err) { next(err); }
});

export default router;
