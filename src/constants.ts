import { Category } from './types';

export const INCOME_CATEGORIES: Category[] = [
  'Salary', 'Freelance', 'Investment', 'Gifts', 'Refunds', 'Pocket Money', 'Other Income'
];

export const EXPENSE_CATEGORIES: Category[] = [
  'Food & Groceries', 'Rent & EMI', 'Transport', 'Entertainment', 'Shopping', 'Health', 'Education', 'Bills & Utilities', 'Travel', 'Insurance', 'Subscriptions', 'Maintenance', 'Pets', 'Charity', 'Other Expense', 'Transfer'
];

export const ALL_CATEGORIES: Category[] = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const CATEGORY_COLORS: Record<Category, string> = {
  'Salary': '#10b981',
  'Freelance': '#34d399',
  'Investment': '#059669',
  'Gifts': '#10b981',
  'Refunds': '#34d399',
  'Pocket Money': '#059669',
  'Other Income': '#6ee7b7',
  'Food & Groceries': '#ef4444',
  'Rent & EMI': '#3b82f6',
  'Transport': '#f97316',
  'Entertainment': '#a855f7',
  'Shopping': '#ec4899',
  'Health': '#14b8a6',
  'Education': '#f59e0b',
  'Bills & Utilities': '#0ea5e9',
  'Travel': '#f97316',
  'Insurance': '#3b82f6',
  'Subscriptions': '#a855f7',
  'Maintenance': '#64748b',
  'Pets': '#ec4899',
  'Charity': '#ef4444',
  'Other Expense': '#64748b',
  'Transfer': '#8b5cf6'
};
