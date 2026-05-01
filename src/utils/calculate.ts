import type { Expense } from '../types';

export interface Settlement {
  debtor: 'me' | 'them' | 'even';
  amountCents: number;
}

export function calculate(expenses: Expense[]): Settlement {
  let balance = 0; // positive = they owe me, negative = I owe them

  for (const e of expenses) {
    if (e.paidBy === 'me')        balance += Math.ceil(e.cost / 2);
    else if (e.paidBy === 'them') balance -= Math.floor(e.cost / 2);
    else if (e.paidBy === 'them-all') balance -= e.cost;
    else if (e.paidBy === 'me-all')   balance += e.cost;
    // 'split': no net change
  }

  if (balance > 0) return { debtor: 'them', amountCents: balance };
  if (balance < 0) return { debtor: 'me', amountCents: -balance };
  return { debtor: 'even', amountCents: 0 };
}

export function formatCents(cents: number): string {
  return '$' + (cents / 100).toFixed(2);
}
