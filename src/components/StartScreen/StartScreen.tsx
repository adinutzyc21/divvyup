import { useRef, useState } from 'react';
import type { Expense } from '../../types';
import { parseCsvExpenses } from '../../utils/csv';
import styles from './StartScreen.module.css';

interface Props {
  onSubmit: (topicName: string, otherPersonName: string, expenses?: Expense[]) => void;
  onBack: () => void;
}

export function StartScreen({ onSubmit, onBack }: Props) {
  const [topicName, setTopicName] = useState('');
  const [otherPersonName, setOtherPersonName] = useState('');
  const [importedExpenses, setImportedExpenses] = useState<Expense[] | null>(null);
  const [inferredName, setInferredName] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isImporting = importedExpenses !== null;
  const needsName = !isImporting || inferredName === null;
  const effectiveName = isImporting && inferredName ? inferredName : otherPersonName.trim();
  const valid = topicName.trim().length > 0 && effectiveName.length > 0;

  function handleFileChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      const parsed = parseCsvExpenses(text);
      if (!parsed) {
        setParseError('Could not parse this CSV. Make sure it was exported from DivvyUp.');
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        setParseError(null);
        setImportedExpenses(parsed.expenses);
        setInferredName(parsed.inferredOtherName);
        setFileName(file.name);
        if (parsed.inferredOtherName) setOtherPersonName('');
      }
    };
    reader.readAsText(file);
  }

  function clearImport() {
    setImportedExpenses(null);
    setInferredName(null);
    setFileName(null);
    setParseError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function handleSubmit() {
    if (!valid) return;
    if (isImporting) {
      onSubmit(topicName.trim(), effectiveName, importedExpenses);
    } else {
      onSubmit(topicName.trim(), otherPersonName.trim());
    }
  }

  return (
    <div className={styles.container}>
      <button className={styles.back} onClick={onBack}>← Back</button>
      <h2 className={styles.heading}>New topic</h2>

      <label className={styles.label}>
        Topic name
        <input
          className={styles.input}
          type="text"
          placeholder="e.g. Trip to Japan"
          value={topicName}
          onChange={e => setTopicName(e.target.value)}
          autoFocus
        />
      </label>

      {needsName && (
        <label className={styles.label}>
          Splitting with
          <input
            className={styles.input}
            type="text"
            placeholder="Their name"
            value={otherPersonName}
            onChange={e => setOtherPersonName(e.target.value)}
          />
        </label>
      )}

      {isImporting ? (
        <div className={styles.importBadge}>
          <span className={styles.importInfo}>
            {inferredName && <span className={styles.inferredName}>with {inferredName} · </span>}
            {importedExpenses!.length} expense{importedExpenses!.length !== 1 ? 's' : ''} from <em>{fileName}</em>
          </span>
          <button className={styles.clearImport} onClick={clearImport}>✕ Remove</button>
        </div>
      ) : (
        <>
          <div className={styles.divider}>or</div>
          <button className={styles.importBtn} onClick={() => fileInputRef.current?.click()}>
            Import from CSV
          </button>
          {parseError && <p className={styles.parseError}>{parseError}</p>}
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className={styles.hiddenInput}
        onChange={handleFileChange}
      />

      <button className={styles.submit} disabled={!valid} onClick={handleSubmit}>
        {isImporting ? 'Import & view results' : 'Start adding expenses'}
      </button>
    </div>
  );
}
