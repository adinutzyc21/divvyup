import type { Payer } from '../../../types';
import styles from './Step.module.css';

interface Props {
  value: Payer;
  otherPersonName: string;
  onChange: (v: Payer) => void;
}

const options: { value: Payer; label: (other: string) => string }[] = [
  { value: 'me',       label: () => 'I paid' },
  { value: 'them',     label: other => `${other} paid` },
  { value: 'split',    label: () => 'We split it equally' },
  { value: 'me-all',   label: other => `${other} owes the whole sum` },
  { value: 'them-all', label: () => 'I owe the whole sum' },
];

export function ExpensePaidBy({ value, otherPersonName, onChange }: Props) {
  return (
    <div className={styles.step}>
      <p className={styles.label}>Who paid?</p>
      <div className={styles.radioGroup}>
        {options.map(opt => (
          <label key={opt.value} className={styles.radioLabel}>
            <input
              type="radio"
              name="paidBy"
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            {opt.label(otherPersonName)}
          </label>
        ))}
      </div>
    </div>
  );
}
