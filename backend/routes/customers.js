import { Router } from 'express';
import db from '../db/database.js';
import { sanitize } from '../middleware/errorHandler.js';

const router = Router();

function mapCustomer(row) {
  return {
    id: row.id, name: row.name, mobile: row.mobile, email: row.email,
    status: row.status, city: row.city, joined: row.joined,
  };
}

router.get('/', (_req, res, next) => {
  try {
    const rows = [...db.data.customers].sort((a, b) => a.name.localeCompare(b.name));
    res.json({ success: true, data: rows.map(mapCustomer) });
  } catch (err) { next(err); }
});

router.post('/', (req, res, next) => {
  try {
    const { name, mobile, email, city, status = 'active' } = req.body;
    if (!name || !mobile) {
      return res.status(400).json({ success: false, message: 'Name and mobile are required', code: 400 });
    }
    const id = `C${String(db.data.customers.length + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    const customer = {
      id, name: sanitize(name), mobile: sanitize(mobile),
      email: sanitize(email || ''), status, city: sanitize(city || ''),
      joined: today, created_at: now, updated_at: now,
    };
    db.data.customers.push(customer);
    db.persist();
    res.status(201).json({ success: true, data: mapCustomer(customer) });
  } catch (err) { next(err); }
});

export default router;
