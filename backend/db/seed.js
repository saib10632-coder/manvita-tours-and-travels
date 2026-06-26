import db from './database.js';

const CUSTOMERS = [
  { id: 'C001', name: 'Arjun Sharma', mobile: '9876543210', email: 'arjun.s@email.com', status: 'active', joined: '2024-01-15', city: 'Chennai' },
  { id: 'C002', name: 'Priya Nair', mobile: '9845012345', email: 'priya.n@email.com', status: 'active', joined: '2024-02-20', city: 'Bangalore' },
  { id: 'C003', name: 'Ravi Kumar', mobile: '9765432100', email: 'ravi.k@email.com', status: 'inactive', joined: '2024-03-05', city: 'Hyderabad' },
  { id: 'C004', name: 'Sneha Reddy', mobile: '9988776655', email: 'sneha.r@email.com', status: 'active', joined: '2024-03-18', city: 'Mumbai' },
  { id: 'C005', name: 'Vikram Patel', mobile: '9912345678', email: 'vikram.p@email.com', status: 'active', joined: '2024-04-01', city: 'Ahmedabad' },
  { id: 'C006', name: 'Meena Iyer', mobile: '9823456789', email: 'meena.i@email.com', status: 'blocked', joined: '2024-04-22', city: 'Coimbatore' },
  { id: 'C007', name: 'Suresh Babu', mobile: '9734567890', email: 'suresh.b@email.com', status: 'active', joined: '2024-05-10', city: 'Trichy' },
  { id: 'C008', name: 'Anitha Lakshmi', mobile: '9645678901', email: 'anitha.l@email.com', status: 'active', joined: '2024-05-28', city: 'Madurai' },
  { id: 'C009', name: 'Deepak Menon', mobile: '9556789012', email: 'deepak.m@email.com', status: 'pending', joined: '2024-06-14', city: 'Kochi' },
  { id: 'C010', name: 'Kavitha Raj', mobile: '9467890123', email: 'kavitha.r@email.com', status: 'active', joined: '2024-06-30', city: 'Salem' },
  { id: 'C011', name: 'Balaji Natarajan', mobile: '9378901234', email: 'balaji.n@email.com', status: 'active', joined: '2024-07-15', city: 'Chennai' },
  { id: 'C012', name: 'Radha Krishnan', mobile: '9289012345', email: 'radha.k@email.com', status: 'active', joined: '2024-07-28', city: 'Vellore' },
  { id: 'C013', name: 'Sundar Pichai', mobile: '9190123456', email: 'sundar.p@email.com', status: 'inactive', joined: '2024-08-10', city: 'Madurai' },
  { id: 'C014', name: 'Lalitha Devi', mobile: '9001234567', email: 'lalitha.d@email.com', status: 'active', joined: '2024-08-25', city: 'Pondicherry' },
  { id: 'C015', name: 'Gopal Krishnan', mobile: '8912345678', email: 'gopal.k@email.com', status: 'active', joined: '2024-09-05', city: 'Tirunelveli' },
  { id: 'C016', name: 'Nithya Srinivasan', mobile: '8823456789', email: 'nithya.s@email.com', status: 'active', joined: '2024-09-18', city: 'Chennai' },
  { id: 'C017', name: 'Karthik Raja', mobile: '8734567890', email: 'karthik.r@email.com', status: 'pending', joined: '2024-10-02', city: 'Erode' },
  { id: 'C018', name: 'Divya Bharathi', mobile: '8645678901', email: 'divya.b@email.com', status: 'active', joined: '2024-10-20', city: 'Tirupur' },
];

const WALLETS = [
  { id: 'W001', customer_id: 'C001', balance: 45000, auto_deduct_limit: 5000, auto_deduct_enabled: true, status: 'active', created_date: '2024-01-15', notes: 'Family tour package', last_activity: '2024-12-01' },
  { id: 'W002', customer_id: 'C002', balance: 78500, auto_deduct_limit: 10000, auto_deduct_enabled: true, status: 'active', created_date: '2024-02-20', notes: 'Honeymoon package', last_activity: '2024-11-28' },
  { id: 'W003', customer_id: 'C003', balance: 12000, auto_deduct_limit: 8000, auto_deduct_enabled: false, status: 'active', created_date: '2024-03-05', notes: 'Business travel', last_activity: '2024-10-15' },
  { id: 'W004', customer_id: 'C004', balance: 95000, auto_deduct_limit: 15000, auto_deduct_enabled: true, status: 'active', created_date: '2024-03-18', notes: 'Corporate account', last_activity: '2024-12-05' },
  { id: 'W005', customer_id: 'C005', balance: 33000, auto_deduct_limit: 6000, auto_deduct_enabled: true, status: 'active', created_date: '2024-04-01', notes: 'Weekend trips', last_activity: '2024-11-22' },
  { id: 'W006', customer_id: 'C006', balance: 4200, auto_deduct_limit: 5000, auto_deduct_enabled: false, status: 'active', created_date: '2024-04-22', notes: 'Low balance – blocked', last_activity: '2024-09-10' },
  { id: 'W007', customer_id: 'C007', balance: 62000, auto_deduct_limit: 8000, auto_deduct_enabled: true, status: 'active', created_date: '2024-05-10', notes: 'Annual trip plan', last_activity: '2024-12-03' },
  { id: 'W008', customer_id: 'C008', balance: 28500, auto_deduct_limit: 7000, auto_deduct_enabled: true, status: 'active', created_date: '2024-05-28', notes: 'Pilgrimage packages', last_activity: '2024-11-30' },
  { id: 'W009', customer_id: 'C009', balance: 15000, auto_deduct_limit: 5000, auto_deduct_enabled: false, status: 'active', created_date: '2024-06-14', notes: 'Pending verification', last_activity: '2024-11-01' },
  { id: 'W010', customer_id: 'C010', balance: 52000, auto_deduct_limit: 9000, auto_deduct_enabled: true, status: 'active', created_date: '2024-06-30', notes: 'Group tour leader', last_activity: '2024-12-04' },
  { id: 'W011', customer_id: 'C011', balance: 88000, auto_deduct_limit: 12000, auto_deduct_enabled: true, status: 'active', created_date: '2024-07-15', notes: 'Premium member', last_activity: '2024-12-06' },
  { id: 'W012', customer_id: 'C012', balance: 19500, auto_deduct_limit: 4000, auto_deduct_enabled: true, status: 'active', created_date: '2024-07-28', notes: 'Monthly deductions', last_activity: '2024-11-25' },
  { id: 'W013', customer_id: 'C013', balance: 7000, auto_deduct_limit: 6000, auto_deduct_enabled: false, status: 'inactive', created_date: '2024-08-10', notes: 'Inactive account', last_activity: '2024-08-30' },
  { id: 'W014', customer_id: 'C014', balance: 41000, auto_deduct_limit: 7500, auto_deduct_enabled: true, status: 'active', created_date: '2024-08-25', notes: 'Heritage tours', last_activity: '2024-12-02' },
  { id: 'W015', customer_id: 'C015', balance: 73000, auto_deduct_limit: 11000, auto_deduct_enabled: true, status: 'active', created_date: '2024-09-05', notes: 'VIP customer', last_activity: '2024-12-07' },
  { id: 'W016', customer_id: 'C016', balance: 56000, auto_deduct_limit: 8500, auto_deduct_enabled: true, status: 'active', created_date: '2024-09-18', notes: 'Adventure packages', last_activity: '2024-12-01' },
  { id: 'W017', customer_id: 'C017', balance: 22000, auto_deduct_limit: 5500, auto_deduct_enabled: false, status: 'active', created_date: '2024-10-02', notes: 'Awaiting ID proof', last_activity: '2024-10-20' },
  { id: 'W018', customer_id: 'C018', balance: 49000, auto_deduct_limit: 9500, auto_deduct_enabled: true, status: 'active', created_date: '2024-10-20', notes: 'Festival specials', last_activity: '2024-11-28' },
];

const TX_SEED = [
  { desc: 'Initial Deposit', type: 'credit', amount: 50000 },
  { desc: 'Ooty Hill Station Tour', type: 'debit', amount: 8500 },
  { desc: 'Top-Up by Customer', type: 'credit', amount: 20000 },
  { desc: 'Kerala Backwaters Package', type: 'debit', amount: 15000 },
  { desc: 'Auto-Deduction – Monthly', type: 'debit', amount: 6000 },
  { desc: 'Goa Beach Trip', type: 'debit', amount: 12000 },
  { desc: 'Refund – Cancelled Tour', type: 'credit', amount: 7500 },
  { desc: 'Manali Snow Tour Package', type: 'debit', amount: 18000 },
];

function dateOffset(days) {
  const d = new Date('2024-12-08');
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

if (db.data.customers.length > 0) {
  console.log('Database already seeded.');
  process.exit(0);
}

const now = new Date().toISOString();
db.data.customers = CUSTOMERS.map(c => ({ ...c, created_at: now, updated_at: now }));
db.data.wallets = WALLETS.map(w => ({ ...w, created_at: now, updated_at: now }));

const orders = [];
for (const w of WALLETS) {
  const txCount = 5 + (w.id.charCodeAt(1) % 4);
  let runBal = w.balance;
  for (let i = 0; i < txCount; i++) {
    const seed = TX_SEED[(i + w.id.charCodeAt(1)) % TX_SEED.length];
    const amt = seed.amount + (i * 137) % 1000;
    orders.push({
      id: `TX-${w.id}-${String(i + 1).padStart(3, '0')}`,
      wallet_id: w.id,
      customer_id: w.customer_id,
      transaction_date: dateOffset(i * 4 + 1),
      description: seed.desc,
      type: seed.type,
      amount: Math.abs(amt),
      status: 'completed',
      balance_after: runBal,
      created_at: now,
    });
    if (seed.type === 'credit') runBal -= amt; else runBal += amt;
  }
}
db.data.orders = orders;
db.persist();

console.log('Database seeded:', CUSTOMERS.length, 'customers,', WALLETS.length, 'wallets,', orders.length, 'transactions.');
