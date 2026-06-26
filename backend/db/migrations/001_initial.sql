CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  city TEXT,
  joined TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customer_prepaid_travel_wallet (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  balance REAL NOT NULL DEFAULT 0,
  auto_deduct_limit REAL NOT NULL,
  auto_deduct_enabled INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_date TEXT NOT NULL,
  last_activity TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  wallet_id TEXT NOT NULL REFERENCES customer_prepaid_travel_wallet(id),
  customer_id TEXT NOT NULL REFERENCES customers(id),
  type TEXT NOT NULL CHECK(type IN ('credit', 'debit')),
  amount REAL NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'completed',
  balance_after REAL NOT NULL,
  transaction_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wallet_customer ON customer_prepaid_travel_wallet(customer_id);
CREATE INDEX IF NOT EXISTS idx_wallet_status ON customer_prepaid_travel_wallet(status);
CREATE INDEX IF NOT EXISTS idx_orders_wallet ON orders(wallet_id);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(transaction_date);
