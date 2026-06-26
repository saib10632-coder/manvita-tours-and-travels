export function walletHealth(balance, autoDeductLimit) {
  if (balance <= 0) return { level: 'critical', label: 'Insufficient Funds', color: '#ef476f' };
  if (balance < autoDeductLimit) return { level: 'low', label: 'Low Balance', color: '#ffd166' };
  if (balance < autoDeductLimit * 2) return { level: 'moderate', label: 'Moderate', color: '#f4a261' };
  return { level: 'healthy', label: 'Healthy', color: '#06d6a0' };
}

export function processTransaction({ wallet, type, amount, description, txCount = 0 }) {
  const balance = wallet.balance;
  const newBalance = type === 'credit' ? balance + amount : balance - amount;
  const warnings = [];

  if (type === 'debit' && amount > balance) {
    return { success: false, error: 'Insufficient wallet balance for this deduction.' };
  }
  if (type === 'debit' && newBalance < wallet.auto_deduct_limit && wallet.auto_deduct_enabled) {
    warnings.push(`Balance will fall below auto-deduction limit (₹${wallet.auto_deduct_limit}).`);
  }

  const newTx = {
    id: `TX-${wallet.id}-${String(txCount + 1).padStart(3, '0')}`,
    wallet_id: wallet.id,
    customer_id: wallet.customer_id,
    transaction_date: new Date().toISOString().split('T')[0],
    description: description || (type === 'credit' ? 'Manual Top-Up' : 'Manual Deduction'),
    type,
    amount,
    status: 'completed',
    balance_after: newBalance,
  };

  return { success: true, newBalance, transaction: newTx, warnings };
}

export function validateWalletPayload(data) {
  const errors = [];
  if (!data.customer_id) errors.push({ field: 'customer_id', message: 'Customer is required.' });
  if (!data.balance || isNaN(data.balance) || Number(data.balance) <= 0)
    errors.push({ field: 'balance', message: 'Enter a valid initial balance.' });
  if (!data.auto_deduct_limit || isNaN(data.auto_deduct_limit) || Number(data.auto_deduct_limit) <= 0)
    errors.push({ field: 'auto_deduct_limit', message: 'Enter a valid auto-deduction limit.' });
  if (Number(data.balance) < Number(data.auto_deduct_limit))
    errors.push({ field: 'auto_deduct_limit', message: 'Auto-deduct limit cannot exceed initial balance.' });
  return errors;
}

export function getWalletAlerts(wallets, customers) {
  const alerts = [];
  for (const w of wallets) {
    const health = walletHealth(w.balance, w.auto_deduct_limit);
    if (health.level === 'critical' || health.level === 'low') {
      const cust = customers.find(c => c.id === w.customer_id);
      alerts.push({
        walletId: w.id,
        customerId: w.customer_id,
        customerName: cust?.name || 'Unknown',
        balance: w.balance,
        autoDeductLimit: w.auto_deduct_limit,
        health,
        type: health.level === 'critical' ? 'danger' : 'warning',
        message: health.level === 'critical'
          ? `${cust?.name}'s wallet has ZERO balance. Auto-deductions paused.`
          : `${cust?.name}'s wallet balance is below auto-deduction limit.`,
      });
    }
  }
  return alerts;
}
