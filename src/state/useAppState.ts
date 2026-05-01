import { useState, useEffect } from 'react';
import type { AppState, Topic, Payer } from '../types';

const STORAGE_KEY = 'divvyup-topics';

function loadTopics(): Topic[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Topic[]) : [];
  } catch {
    return [];
  }
}

const BLANK_DRAFT = {
  draftName: '',
  draftCost: '',
  draftPaidBy: 'me' as Payer,
};

function initialState(): AppState {
  const topics = loadTopics();
  return {
    screen: 'home',
    topics,
    activeTopicId: null,
    ...BLANK_DRAFT,
  };
}

export function useAppState() {
  const [state, setState] = useState<AppState>(initialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.topics));
  }, [state.topics]);

  function activeTopic(): Topic | undefined {
    return state.topics.find(t => t.id === state.activeTopicId);
  }

  function createTopic(topicName: string, otherPersonName: string, initialExpenses: import('../types').Expense[] = []) {
    const topic: Topic = {
      id: crypto.randomUUID(),
      topicName,
      otherPersonName,
      expenses: initialExpenses,
    };
    setState(s => ({
      ...s,
      topics: [...s.topics, topic],
      activeTopicId: topic.id,
      screen: initialExpenses.length > 0 ? 'results' : 'wizard',
      ...BLANK_DRAFT,
    }));
  }

  function openTopic(id: string) {
    setState(s => ({ ...s, activeTopicId: id, screen: 'results' }));
  }

  function deleteTopic(id: string) {
    setState(s => ({
      ...s,
      topics: s.topics.filter(t => t.id !== id),
      activeTopicId: s.activeTopicId === id ? null : s.activeTopicId,
      screen: s.activeTopicId === id ? 'home' : s.screen,
    }));
  }

  function goHome() {
    setState(s => ({ ...s, screen: 'home', activeTopicId: null, ...BLANK_DRAFT }));
  }

  function goToStart() {
    setState(s => ({ ...s, screen: 'start' }));
  }

  function setDraftField(field: 'draftName' | 'draftCost' | 'draftPaidBy', value: string | Payer) {
    setState(s => ({ ...s, [field]: value }));
  }

  function commitExpense() {
    setState(s => {
      const costCents = Math.round(parseFloat(s.draftCost) * 100);
      const expense = {
        id: crypto.randomUUID(),
        name: s.draftName.trim(),
        cost: costCents,
        paidBy: s.draftPaidBy,
      };
      const topics = s.topics.map(t =>
        t.id === s.activeTopicId ? { ...t, expenses: [...t.expenses, expense] } : t
      );
      return { ...s, topics, ...BLANK_DRAFT };
    });
  }

  function importExpenses(expenses: import('../types').Expense[]) {
    setState(s => ({
      ...s,
      topics: s.topics.map(t =>
        t.id === s.activeTopicId ? { ...t, expenses } : t
      ),
    }));
  }

  function updateExpense(expenseId: string, patch: { name: string; cost: number; paidBy: Payer }) {
    setState(s => ({
      ...s,
      topics: s.topics.map(t =>
        t.id === s.activeTopicId
          ? { ...t, expenses: t.expenses.map(e => e.id === expenseId ? { ...e, ...patch } : e) }
          : t
      ),
    }));
  }

  function finalize() {
    setState(s => ({ ...s, screen: 'results', ...BLANK_DRAFT }));
  }

  function addMore() {
    setState(s => ({ ...s, screen: 'wizard', ...BLANK_DRAFT }));
  }

  return {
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
  };
}
