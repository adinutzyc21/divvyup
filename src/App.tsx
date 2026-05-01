import { useAppState } from './state/useAppState';
import { HomeScreen } from './components/HomeScreen/HomeScreen';
import { StartScreen } from './components/StartScreen/StartScreen';
import { WizardShell } from './components/wizard/WizardShell';
import { ResultsScreen } from './components/ResultsScreen/ResultsScreen';

export function App() {
  const {
    state,
    activeTopic,
    createTopic,
    openTopic,
    deleteTopic,
    goHome,
    goToStart,
    setDraftField,
    commitExpense,
    updateExpense,
    importExpenses,
    finalize,
    addMore,
  } = useAppState();

  const topic = activeTopic();

  if (state.screen === 'home') {
    return (
      <HomeScreen
        topics={state.topics}
        onNewTopic={goToStart}
        onOpenTopic={openTopic}
        onDeleteTopic={deleteTopic}
      />
    );
  }

  if (state.screen === 'start') {
    return <StartScreen onSubmit={(t, o, expenses) => createTopic(t, o, expenses)} onBack={goHome} />;
  }

  if (state.screen === 'wizard' && topic) {
    return (
      <WizardShell
        state={state}
        otherPersonName={topic.otherPersonName}
        onSetDraft={setDraftField}
        onContinue={commitExpense}
        onDivvyUp={finalize}
      />
    );
  }

  if (state.screen === 'results' && topic) {
    return <ResultsScreen topic={topic} onAddMore={addMore} onHome={goHome} onUpdateExpense={updateExpense} onImportExpenses={importExpenses} />;
  }

  return null;
}
