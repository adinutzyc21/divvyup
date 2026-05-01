import styles from './Step.module.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export function ExpenseCost({ value, onChange }: Props) {
  return (
    <div className={styles.step}>
      <label className={styles.label}>
        Cost
        <div className={styles.currencyWrapper}>
          <span className={styles.currencySymbol}>$</span>
          <input
            className={styles.currencyInput}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={value}
            onChange={e => onChange(e.target.value)}
            autoFocus
          />
        </div>
      </label>
    </div>
  );
}
