export type TransactionType = 'income' | 'expense';

export type RecurringFrequency = 'one-time' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export type Category = string;

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  account: string;
  date: string;
  notes: string;
  type: TransactionType;
}

export interface RecurringTransaction {
  id: string;
  amount: number;
  category: Category;
  account: string;
  notes: string;
  type: TransactionType;
  frequency: RecurringFrequency;
  nextDate: string;
  enabled: boolean;
}

export interface Budget {
  category: Category;
  limit: number;
}
