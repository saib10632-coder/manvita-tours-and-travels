import express from 'express';
import cors from 'cors';
import db from './db/database.js';
import walletRoutes from './routes/wallets.js';
import customerRoutes from './routes/customers.js';
import dashboardRoutes from './routes/dashboard.js';
import reportRoutes from './routes/reports.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', project: 'customer-prepaid-travel-wallet' });
});

app.get('/api/transactions', (_req, res, next) => {
  try {
    const grouped = {};
    for (const row of db.data.orders) {
      const tx = {
        id: row.id, walletId: row.wallet_id, customerId: row.customer_id,
        date: row.transaction_date, description: row.description,
        type: row.type, amount: row.amount, status: row.status,
        balanceAfter: row.balance_after,
      };
      if (!grouped[row.wallet_id]) grouped[row.wallet_id] = [];
      grouped[row.wallet_id].push(tx);
    }
    res.json({ success: true, data: grouped });
  } catch (err) { next(err); }
});

app.use('/api/customer_prepaid_travel_wallet', walletRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Travel Wallet API running on http://localhost:${PORT}`);
});
