import { useRef, useState } from 'react';
import type { Expense, Payer, Topic } from '../../types';
import { calculate, formatCents } from '../../utils/calculate';
import { downloadCsv, parseCsvExpenses } from '../../utils/csv';
import styles from './ResultsScreen.module.css';

interface Props {
  topic: Topic;
  onAddMore: () => void;
  onHome: () => void;
  onUpdateExpense: (id: string, patch: { name: string; cost: number; paidBy: Payer }) => void;
  onImportExpenses: (expenses: Expense[]) => void;
}

export function ResultsScreen({ topic, onAddMore, onHome, onUpdateExpense, onImportExpenses }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editName, setEditName] = useState('');
  const [editCost, setEditCost] = useState('');
  const [editPaidBy, setEditPaidBy] = useState<Payer>('me');

  const settlement = calculate(topic.expenses);

  let settlementText: string;
  if (settlement.debtor === 'even') {
    settlementText = "You're all square!";
  } else if (settlement.debtor === 'them') {
    settlementText = `${topic.otherPersonName} owes you ${formatCents(settlement.amountCents)}`;
  } else {
    settlementText = `You owe ${topic.otherPersonName} ${formatCents(settlement.amountCents)}`;
  }

  function startEdit(e: Expense) {
    setEditingId(e.id);
    setEditName(e.name);
    setEditCost((e.cost / 100).toFixed(2));
    setEditPaidBy(e.paidBy);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  function saveEdit() {
    if (!editingId) return;
    const costCents = Math.round(parseFloat(editCost) * 100);
    if (editName.trim() === '' || isNaN(costCents) || costCents <= 0) return;
    onUpdateExpense(editingId, { name: editName.trim(), cost: costCents, paidBy: editPaidBy });
    setEditingId(null);
  }

  const saveDisabled = editName.trim() === '' || editCost === '' || parseFloat(editCost) <= 0;

  function handleFileChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      const parsed = parseCsvExpenses(text);
      if (!parsed) {
        setImportError('Could not parse CSV. Make sure it was exported from DivvyUp.');
      } else {
        setImportError(null);
        onImportExpenses(parsed.expenses);
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  }

  return (
    <div className={styles.container}>
      <button className={styles.back} onClick={onHome}>← All topics</button>

      <div className={styles.header}>
        <h2 className={styles.topicName}>{topic.topicName}</h2>
        <p className={styles.sub}>with {topic.otherPersonName}</p>
      </div>

      <div className={styles.settlement}>{settlementText}</div>

      {topic.expenses.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Expense</th>
              <th>Cost</th>
              <th>Paid by</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {topic.expenses.map(e => {
              if (e.id === editingId) {
                return (
                  <tr key={e.id} className={styles.editRow}>
                    <td>
                      <input
                        className={styles.editInput}
                        type="text"
                        value={editName}
                        onChange={ev => setEditName(ev.target.value)}
                        autoFocus
                      />
                    </td>
                    <td>
                      <div className={styles.costWrapper}>
                        <span className={styles.currencySymbol}>$</span>
                        <input
                          className={styles.costInput}
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={editCost}
                          onChange={ev => setEditCost(ev.target.value)}
                        />
                      </div>
                    </td>
                    <td>
                      <select
                        className={styles.editSelect}
                        value={editPaidBy}
                        onChange={ev => setEditPaidBy(ev.target.value as Payer)}
                      >
                        <option value="me">I paid</option>
                        <option value="them">{topic.otherPersonName} paid</option>
                        <option value="split">Split equally</option>
                        <option value="me-all">{topic.otherPersonName} owes the whole sum</option>
                        <option value="them-all">I owe the whole sum</option>
                      </select>
                    </td>
                    <td className={styles.actions}>
                      <button className={styles.saveBtn} onClick={saveEdit} disabled={saveDisabled}>Save</button>
                      <button className={styles.cancelBtn} onClick={cancelEdit}>Cancel</button>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={e.id}>
                  <td>{e.name}</td>
                  <td>{formatCents(e.cost)}</td>
                  <td>{
                    e.paidBy === 'me' ? 'I paid' :
                    e.paidBy === 'them' ? `${topic.otherPersonName} paid` :
                    e.paidBy === 'split' ? 'Split equally' :
                    e.paidBy === 'me-all' ? `${topic.otherPersonName} owes all` :
                    'I owe all'
                  }</td>
                  <td className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => startEdit(e)}>Edit</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className={styles.bottomActions}>
        <button className={styles.secondary} onClick={onAddMore}>Add more expenses</button>
        <button
          className={styles.secondary}
          onClick={() => downloadCsv(topic.expenses, topic.topicName, topic.otherPersonName)}
          disabled={topic.expenses.length === 0}
        >
          Export CSV
        </button>
        <button className={styles.secondary} onClick={() => fileInputRef.current?.click()}>
          Import CSV
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className={styles.hiddenInput}
          onChange={handleFileChange}
        />
      </div>
      {importError && <p className={styles.importError}>{importError}</p>}
    </div>
  );
}
