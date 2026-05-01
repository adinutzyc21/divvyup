export type Payer = 'me' | 'them' | 'split' | 'me-all' | 'them-all';

export interface Expense {
  id: string;
  name: string;
  cost: number; // integer cents
  paidBy: Payer;
}

export interface Topic {
  id: string;
  topicName: string;
  otherPersonName: string;
  expenses: Expense[];
}

export type Screen = 'home' | 'start' | 'wizard' | 'results';

export interface AppState {
  screen: Screen;
  topics: Topic[];
  activeTopicId: string | null;
  // transient wizard draft — not persisted
  draftName: string;
  draftCost: string;
  draftPaidBy: Payer;
}
