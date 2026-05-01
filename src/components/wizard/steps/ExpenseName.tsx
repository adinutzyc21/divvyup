import styles from './Step.module.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export function ExpenseName({ value, onChange }: Props) {
  return (
    <div className={styles.step}>
      <label className={styles.label}>
        Expense name
        <input
          className={styles.input}
          type="text"
          placeholder="e.g. Dinner"
          value={value}
          onChange={e => onChange(e.target.value)}
          autoFocus
        />
      </label>
    </div>
  );
}
