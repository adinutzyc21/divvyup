import type { AppState, Payer } from '../../types';
import { ExpenseName } from './steps/ExpenseName';
import { ExpenseCost } from './steps/ExpenseCost';
import { ExpensePaidBy } from './steps/ExpensePaidBy';
import styles from './WizardShell.module.css';

interface Props {
  state: AppState;
  otherPersonName: string;
  onSetDraft: (field: 'draftName' | 'draftCost' | 'draftPaidBy', value: string | Payer) => void;
  onContinue: () => void;
  onDivvyUp: () => void;
}

export function WizardShell({ state, otherPersonName, onSetDraft, onContinue, onDivvyUp }: Props) {
  const continueDisabled =
    state.draftName.trim() === '' ||
    state.draftCost === '' ||
    parseFloat(state.draftCost) <= 0;

  return (
    <div className={styles.container}>
      <div className={styles.fields}>
        <ExpenseName value={state.draftName} onChange={v => onSetDraft('draftName', v)} />
        <ExpenseCost value={state.draftCost} onChange={v => onSetDraft('draftCost', v)} />
        <ExpensePaidBy
          value={state.draftPaidBy}
          otherPersonName={otherPersonName}
          onChange={v => onSetDraft('draftPaidBy', v)}
        />
      </div>

      <div className={styles.buttons}>
        <button className={styles.secondary} onClick={onDivvyUp}>Divvy Up</button>
        <button className={styles.primary} disabled={continueDisabled} onClick={onContinue}>
          Continue
        </button>
      </div>
    </div>
  );
}
