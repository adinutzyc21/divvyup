import type { Expense, Payer } from '../types';
import { calculate, formatCents } from './calculate';

function parseRow(line: string): string[] {
  const cells: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      let cell = '';
      i++;
      while (i < line.length) {
        if (line[i] === '"' && line[i + 1] === '"') { cell += '"'; i += 2; }
        else if (line[i] === '"') { i++; break; }
        else { cell += line[i++]; }
      }
      cells.push(cell);
      if (line[i] === ',') i++;
    } else {
      let cell = '';
      while (i < line.length && line[i] !== ',') cell += line[i++];
      cells.push(cell);
      if (line[i] === ',') i++;
    }
  }
  return cells;
}

export interface ParsedCsv {
  expenses: Expense[];
  inferredOtherName: string | null;
}

export function parseCsvExpenses(text: string): ParsedCsv | null {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.length < 2) return null;

  const header = parseRow(lines[0]);
  if (header[0] !== 'Expense' || header[1] !== 'Cost' || header[2] !== 'Paid By') return null;

  const expenses: Expense[] = [];
  let inferredOtherName: string | null = null;

  for (let i = 1; i < lines.length; i++) {
    const row = parseRow(lines[i]);
    if (row.length === 0 || row[0] === '' || row[0] === 'Result') break;

    const name = row[0]?.trim();
    const costStr = row[1]?.replace('$', '').trim();
    const paidByStr = row[2]?.trim();

    if (!name || !costStr) continue;

    const costCents = Math.round(parseFloat(costStr) * 100);
    if (isNaN(costCents) || costCents <= 0) continue;

    let paidBy: Payer = 'me';
    if (paidByStr === 'Split equally') {
      paidBy = 'split';
    } else if (paidByStr === 'I owe all') {
      paidBy = 'them-all';
    } else if (paidByStr?.endsWith(' owes all')) {
      paidBy = 'me-all';
    } else if (paidByStr && paidByStr !== 'Me') {
      paidBy = 'them';
      if (!inferredOtherName) inferredOtherName = paidByStr;
    }

    expenses.push({ id: crypto.randomUUID(), name, cost: costCents, paidBy });
  }

  if (!inferredOtherName) {
    // scan all lines for the Result row (separated from expenses by a blank line)
    for (let i = 1; i < lines.length; i++) {
      const row = parseRow(lines[i]);
      if (row[0] === 'Result') {
        const resultText = row[1]?.trim() ?? '';
        const fromThem = resultText.match(/^(.+?) owes you /);
        const fromMe = resultText.match(/^You owe (.+?) \$/);
        inferredOtherName = fromThem?.[1] ?? fromMe?.[1] ?? null;
        break;
      }
    }
  }

  return expenses.length > 0 ? { expenses, inferredOtherName } : null;
}

export function downloadCsv(expenses: Expense[], topicName: string, otherPersonName: string): void {
  const settlement = calculate(expenses);
  let settlementText: string;
  if (settlement.debtor === 'even') {
    settlementText = "All square";
  } else if (settlement.debtor === 'them') {
    settlementText = `${otherPersonName} owes you ${formatCents(settlement.amountCents)}`;
  } else {
    settlementText = `You owe ${otherPersonName} ${formatCents(settlement.amountCents)}`;
  }

  const rows = [
    ['Expense', 'Cost', 'Paid By'],
    ...expenses.map(e => [
      e.name,
      formatCents(e.cost),
      e.paidBy === 'me' ? 'Me' :
      e.paidBy === 'them' ? otherPersonName :
      e.paidBy === 'split' ? 'Split equally' :
      e.paidBy === 'me-all' ? `${otherPersonName} owes all` :
      'I owe all',
    ]),
    [],
    ['Result', settlementText],
  ];

  const csv = rows.map(r => r.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${topicName.replace(/\s+/g, '-').toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
