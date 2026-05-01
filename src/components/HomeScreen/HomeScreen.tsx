import type { Topic } from '../../types';
import styles from './HomeScreen.module.css';

interface Props {
  topics: Topic[];
  onNewTopic: () => void;
  onOpenTopic: (id: string) => void;
  onDeleteTopic: (id: string) => void;
}

export function HomeScreen({ topics, onNewTopic, onOpenTopic, onDeleteTopic }: Props) {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>DivvyUp</h1>
      {topics.length === 0 ? (
        <p className={styles.empty}>No topics yet. Create one to get started.</p>
      ) : (
        <ul className={styles.list}>
          {topics.map(t => (
            <li key={t.id} className={styles.item}>
              <button className={styles.topicButton} onClick={() => onOpenTopic(t.id)}>
                <span className={styles.topicName}>{t.topicName}</span>
                <span className={styles.topicSub}>with {t.otherPersonName} · {t.expenses.length} expense{t.expenses.length !== 1 ? 's' : ''}</span>
              </button>
              <button
                className={styles.deleteButton}
                onClick={() => onDeleteTopic(t.id)}
                aria-label={`Delete ${t.topicName}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <button className={styles.newButton} onClick={onNewTopic}>+ New topic</button>
    </div>
  );
}
