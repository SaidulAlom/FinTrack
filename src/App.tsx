import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Minus, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PieChart as PieChartIcon, 
  History, 
  Target, 
  Lightbulb, 
  ChevronRight, 
  Filter, 
  Trash2, 
  Moon, 
  Sun,
  Menu,
  X,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Zap,
  Star,
  Pencil,
  Briefcase,
  Handshake,
  Coins,
  PlusCircle,
  Utensils,
  Home,
  Car,
  Tv,
  ShoppingBag,
  HeartPulse,
  GraduationCap,
  MoreHorizontal,
  ChevronDown,
  AlertTriangle,
  Gift,
  Undo2,
  Plane,
  Shield,
  Repeat,
  Wrench,
  PawPrint,
  Heart,
  Bell
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  AreaChart,
  Area,
  LineChart,
  Line,
  CartesianGrid,
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths, addDays, addWeeks, addMonths, addYears, isAfter } from 'date-fns';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Transaction, RecurringTransaction, RecurringFrequency, TransactionType, Category, Budget } from './types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, ALL_CATEGORIES } from './constants';
import { cn, formatCurrency } from './lib/utils';

// --- Constants & Helpers ---

const getCategoryIcon = (category: string) => {
  const icons: Record<string, React.ReactNode> = {
    'Salary': <Briefcase size={18} />,
    'Freelance': <Handshake size={18} />,
    'Investment': <Coins size={18} />,
    'Gifts': <Gift size={18} />,
    'Refunds': <Undo2 size={18} />,
    'Pocket Money': <Wallet size={18} />,
    'Other Income': <PlusCircle size={18} />,
    'Food & Groceries': <Utensils size={18} />,
    'Rent & EMI': <Home size={18} />,
    'Transport': <Car size={18} />,
    'Entertainment': <Tv size={18} />,
    'Shopping': <ShoppingBag size={18} />,
    'Health': <HeartPulse size={18} />,
    'Education': <GraduationCap size={18} />,
    'Bills & Utilities': <Zap size={18} />,
    'Travel': <Plane size={18} />,
    'Insurance': <Shield size={18} />,
    'Subscriptions': <Repeat size={18} />,
    'Maintenance': <Wrench size={18} />,
    'Pets': <PawPrint size={18} />,
    'Charity': <Heart size={18} />,
    'Other Expense': <MoreHorizontal size={18} />,
    'Transfer': <Repeat size={18} />
  };
  return icons[category] || <Target size={18} />;
};

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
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
  return colors[category] || '#6366f1'; // Default indigo for custom categories
};

// --- Components ---

const Card = ({ children, className, id, ...props }: { children: React.ReactNode; className?: string; id?: string } & React.Attributes) => (
  <div id={id} className={cn("bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 min-w-0", className)} {...props}>
    {children}
  </div>
);

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className,
  id,
  type = 'button'
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  className?: string;
  id?: string;
  type?: 'button' | 'submit';
}) => {
  const variants = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 dark:shadow-none",
    secondary: "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 dark:shadow-none",
    outline: "border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-red-200 dark:shadow-none",
    ghost: "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
  };

  return (
    <button 
      id={id}
      type={type}
      onClick={onClick} 
      className={cn(
        "px-4 py-2 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
};

const CategoryDropdown = ({ 
  value, 
  onChange, 
  categories 
}: { 
  value: Category; 
  onChange: (cat: Category) => void; 
  categories: Category[];
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400">
            {getCategoryIcon(value)}
          </span>
          <span className="font-medium">{value}</span>
        </div>
        <ChevronDown size={16} className={cn("transition-transform text-slate-400", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-20 max-h-60 overflow-y-auto p-1"
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onChange(cat);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "w-full px-3 py-2.5 flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors text-left",
                    value === cat && "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400"
                  )}
                >
                  <span className={cn(value === cat ? "text-emerald-500" : "text-slate-400")}>
                    {getCategoryIcon(cat)}
                  </span>
                  <span className="text-sm font-medium">{cat}</span>
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('fintrack_transactions', []);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('fintrack_budgets', [
    { category: 'Food & Groceries', limit: 15000 },
    { category: 'Transport', limit: 5000 },
    { category: 'Rent & EMI', limit: 25000 },
    { category: 'Bills & Utilities', limit: 8000 },
  ]);
  const [isDarkMode, setIsDarkMode] = useLocalStorage('fintrack_darkmode', false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<Category | 'All'>('All');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterAccount, setFilterAccount] = useState<'All' | string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [customCategories, setCustomCategories] = useLocalStorage<string[]>('fintrack_custom_categories', []);
  const [accounts, setAccounts] = useLocalStorage<string[]>('fintrack_accounts', ['Cash', 'Bank', 'Credit Card']);
  const [recurringTransactions, setRecurringTransactions] = useLocalStorage<RecurringTransaction[]>('fintrack_recurring_transactions', []);
  const [newCustomCategory, setNewCustomCategory] = useState('');
  const [newCustomCategoryLimit, setNewCustomCategoryLimit] = useState('1000');
  const [newAccountName, setNewAccountName] = useState('');
  const [recurrence, setRecurrence] = useState<RecurringFrequency>('one-time');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  // Form State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food & Groceries');
  const [account, setAccount] = useState<string>('Cash');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [transferFromAccount, setTransferFromAccount] = useState<string>(accounts[0] ?? 'Cash');
  const [transferToAccount, setTransferToAccount] = useState<string>(accounts[1] ?? accounts[0] ?? 'Bank');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDate, setTransferDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [transferNotes, setTransferNotes] = useState('');

  useEffect(() => {
    if (!accounts.includes(transferFromAccount)) {
      setTransferFromAccount(accounts[0] ?? 'Cash');
    }

    if (!accounts.includes(transferToAccount) || transferToAccount === transferFromAccount) {
      setTransferToAccount(accounts.find((acct) => acct !== transferFromAccount) ?? accounts[0] ?? 'Cash');
    }
  }, [accounts, transferFromAccount, transferToAccount]);

  const getNextRecurringDate = (dateString: string, frequency: RecurringFrequency) => {
    const dateObj = parseISO(dateString);
    if (frequency === 'daily') return format(addDays(dateObj, 1), 'yyyy-MM-dd');
    if (frequency === 'weekly') return format(addWeeks(dateObj, 1), 'yyyy-MM-dd');
    if (frequency === 'monthly') return format(addMonths(dateObj, 1), 'yyyy-MM-dd');
    if (frequency === 'yearly') return format(addYears(dateObj, 1), 'yyyy-MM-dd');
    return dateString;
  };

  useEffect(() => {
    const today = new Date();
    const generatedTransactions: Transaction[] = [];

    const updatedRecurring = recurringTransactions.map((template) => {
      if (!template.enabled) return template;
      let nextDate = parseISO(template.nextDate);
      let updatedTemplate = template;

      while (!isAfter(nextDate, today)) {
        generatedTransactions.push({
          id: crypto.randomUUID(),
          amount: template.amount,
          category: template.category,
          account: template.account,
          date: format(nextDate, 'yyyy-MM-dd'),
          notes: template.notes,
          type: template.type,
        });

        const nextDateString = getNextRecurringDate(format(nextDate, 'yyyy-MM-dd'), template.frequency);
        nextDate = parseISO(nextDateString);
        updatedTemplate = { ...updatedTemplate, nextDate: nextDateString };
      }

      return updatedTemplate;
    });

    if (generatedTransactions.length > 0) {
      setTransactions((prev) => [...generatedTransactions.reverse(), ...prev]);
      setRecurringTransactions(updatedRecurring);
    }
  }, [recurringTransactions, setTransactions, setRecurringTransactions]);

  // Apply dark mode
  useEffect(() => {
    console.log('Dark mode changed:', isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Calculations
  const totalIncome = useMemo(() => 
    transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
  [transactions]);

  const totalExpenses = useMemo(() => 
    transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
  [transactions]);

  const balance = totalIncome - totalExpenses;

  const accountBalances = useMemo(() => {
    return accounts.map((accountName) => ({
      name: accountName,
      balance: transactions
        .filter((t) => t.account === accountName)
        .reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0)
    }));
  }, [accounts, transactions]);

  const budgetAlerts = useMemo(() => {
    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category)
        .reduce((acc, t) => acc + t.amount, 0);
      const percent = (spent / b.limit) * 100;
      
      if (spent > b.limit) {
        return {
          id: `exceeded-${b.category}`,
          category: b.category,
          type: 'exceeded',
          message: `You've exceeded your ${b.category} budget!`,
          severity: 'high',
          spent,
          limit: b.limit,
          percent
        };
      } else if (percent >= 80) {
        return {
          id: `approaching-${b.category}`,
          category: b.category,
          type: 'approaching',
          message: `You've used ${Math.round(percent)}% of your ${b.category} budget.`,
          severity: 'medium',
          spent,
          limit: b.limit,
          percent
        };
      }
      return null;
    }).filter((alert): alert is NonNullable<typeof alert> => alert !== null);
  }, [transactions, budgets]);

  const transferSummary = useMemo(() => {
    const transferExpenses = transactions.filter(t => t.type === 'expense' && t.category === 'Transfer');
    const totalTransferred = transferExpenses.reduce((acc, t) => acc + t.amount, 0);
    return {
      count: transferExpenses.length,
      amount: totalTransferred,
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => (filterCategory === 'All' || t.category === filterCategory))
      .filter(t => (filterType === 'all' || t.type === filterType))
      .filter(t => (filterAccount === 'All' || t.account === filterAccount))
      .filter(t => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return [t.category, t.notes, t.date, t.type, t.account]
          .some((field) => field.toLowerCase().includes(query));
      })
      .filter(t => {
        if (filterStartDate && t.date < filterStartDate) return false;
        if (filterEndDate && t.date > filterEndDate) return false;
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, filterCategory, filterType, filterAccount, searchQuery, filterStartDate, filterEndDate]);

  const pieData = useMemo(() => {
    const expenseData = transactions.filter(t => t.type === 'expense');
    const categories = Array.from(new Set(expenseData.map(t => t.category)));
    return categories.map(cat => ({
      name: cat,
      value: expenseData.filter(t => t.category === cat).reduce((acc, t) => acc + t.amount, 0)
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const barData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }).map((_, i) => {
      const d = subMonths(new Date(), i);
      return {
        month: format(d, 'MMM'),
        income: 0,
        expense: 0,
        fullDate: d
      };
    }).reverse();

    transactions.forEach(t => {
      const tDate = parseISO(t.date);
      last6Months.forEach(m => {
        if (tDate.getMonth() === m.fullDate.getMonth() && tDate.getFullYear() === m.fullDate.getFullYear()) {
          if (t.type === 'income') m.income += t.amount;
          else m.expense += t.amount;
        }
      });
    });

    return last6Months;
  }, [transactions]);

  const yearlyData = useMemo(() => {
    const last12Months = Array.from({ length: 12 }).map((_, i) => {
      const d = subMonths(new Date(), i);
      return {
        month: format(d, 'MMM yy'),
        expense: 0,
        fullDate: d
      };
    }).reverse();

    transactions.forEach(t => {
      if (t.type === 'expense') {
        const tDate = parseISO(t.date);
        last12Months.forEach(m => {
          if (tDate.getMonth() === m.fullDate.getMonth() && tDate.getFullYear() === m.fullDate.getFullYear()) {
            m.expense += t.amount;
          }
        });
      }
    });

    return last12Months;
  }, [transactions]);

  const comparisonData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const previousYear = currentYear - 1;
    
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const data = months.map((month, index) => ({
      month,
      current: 0,
      previous: 0,
      monthIndex: index
    }));

    transactions.forEach(t => {
      if (t.type === 'expense') {
        const tDate = parseISO(t.date);
        const tYear = tDate.getFullYear();
        const tMonth = tDate.getMonth();
        
        if (tYear === currentYear) {
          data[tMonth].current += t.amount;
        } else if (tYear === previousYear) {
          data[tMonth].previous += t.amount;
        }
      }
    });

    return data;
  }, [transactions]);

  const handleUpdateBudget = (category: Category, limit: number) => {
    setBudgets(prev => prev.map(b => b.category === category ? { ...b, limit } : b));
  };

  const handleRemoveBudget = (category: Category) => {
    setBudgets(prev => prev.filter(b => b.category !== category));
  };

  const handleAddBudget = (category: Category, limit: number) => {
    if (budgets.some(b => b.category === category)) return;
    setBudgets(prev => [...prev, { category, limit }]);
  };

  const handleAddCustomBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomCategory.trim()) return;
    
    const categoryName = newCustomCategory.trim();
    if (budgets.some(b => b.category === categoryName)) {
      alert('Budget for this category already exists!');
      return;
    }

    if (!customCategories.includes(categoryName) && !ALL_CATEGORIES.includes(categoryName)) {
      setCustomCategories([...customCategories, categoryName]);
    }

    handleAddBudget(categoryName, Number(newCustomCategoryLimit));
    setNewCustomCategory('');
    setNewCustomCategoryLimit('1000');
  };

  const handleToggleRecurring = (id: string) => {
    setRecurringTransactions((prev) => prev.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item));
  };

  const handleRemoveRecurring = (id: string) => {
    setRecurringTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const accountName = newAccountName.trim();
    if (!accountName) return;
    if (accounts.includes(accountName)) {
      alert('This account already exists.');
      return;
    }
    setAccounts((prev) => [...prev, accountName]);
    setNewAccountName('');
  };

  const handleRemoveAccount = (accountName: string) => {
    if (accounts.length <= 1) {
      alert('At least one account must remain. Create another account before removing this one.');
      return;
    }

    if (transactions.some((t) => t.account === accountName) || recurringTransactions.some((r) => r.account === accountName)) {
      alert('Cannot remove an account that is used by existing transactions or recurring items.');
      return;
    }

    setAccounts((prev) => prev.filter((acct) => acct !== accountName));
    if (account === accountName) {
      setAccount(accounts.find((acct) => acct !== accountName) ?? 'Cash');
    }
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();

    const amountValue = Number(transferAmount);
    if (!transferFromAccount || !transferToAccount || transferFromAccount === transferToAccount) {
      alert('Please choose two different accounts for transfer.');
      return;
    }

    if (!amountValue || amountValue <= 0) {
      alert('Enter a valid transfer amount.');
      return;
    }

    const transferDateValue = transferDate || format(new Date(), 'yyyy-MM-dd');
    const memo = transferNotes.trim();

    const outgoing: Transaction = {
      id: crypto.randomUUID(),
      type: 'expense',
      category: 'Transfer',
      account: transferFromAccount,
      amount: amountValue,
      date: transferDateValue,
      notes: memo ? `${memo} (to ${transferToAccount})` : `Transfer to ${transferToAccount}`,
    };

    const incoming: Transaction = {
      id: crypto.randomUUID(),
      type: 'income',
      category: 'Transfer',
      account: transferToAccount,
      amount: amountValue,
      date: transferDateValue,
      notes: memo ? `${memo} (from ${transferFromAccount})` : `Transfer from ${transferFromAccount}`,
    };

    setTransactions((prev) => [incoming, outgoing, ...prev]);
    setTransferAmount('');
    setTransferNotes('');
    setTransferDate(format(new Date(), 'yyyy-MM-dd'));
    alert('Transfer recorded successfully.');
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      amount: Number(amount),
      category,
      account,
      date,
      notes,
      type
    };

    setTransactions([newTransaction, ...transactions]);

    if (recurrence !== 'one-time') {
      const nextDate = getNextRecurringDate(date, recurrence);
      const recurringEntry: RecurringTransaction = {
        id: crypto.randomUUID(),
        amount: Number(amount),
        category,
        account,
        notes,
        type,
        frequency: recurrence,
        nextDate,
        enabled: true,
      };
      setRecurringTransactions((prev) => [recurringEntry, ...prev]);
    }

    setAmount('');
    setNotes('');
    setRecurrence('one-time');
  };

  const downloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportTransactionsCSV = () => {
    if (transactions.length === 0) {
      setImportMessage('No transactions available to export.');
      return;
    }

    const headers = ['id', 'type', 'category', 'account', 'amount', 'date', 'notes'];
    const rows = transactions.map((t) => [
      t.id,
      t.type,
      t.category,
      t.account,
      t.amount.toFixed(2),
      t.date,
      t.notes.replace(/"/g, '""')
    ].map((field) => `"${field}"`).join(','));

    downloadFile('fintrack-transactions.csv', [headers.join(','), ...rows].join('\n'), 'text/csv;charset=utf-8;');
    setImportMessage('Transactions exported to CSV.');
  };

  const exportTransactionsPDF = async () => {
    if (transactions.length === 0) {
      setImportMessage('No transactions available to export.');
      return;
    }

    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 40;
    const pageHeight = doc.internal.pageSize.height;
    const rowHeight = 18;
    let cursorY = 60;

    doc.setFontSize(18);
    doc.text('FinTrack Transactions', margin, cursorY);

    doc.setFontSize(10);
    cursorY += 20;
    doc.text(`Export Date: ${format(new Date(), 'PPP')}`, margin, cursorY);
    cursorY += 25;

    const headers = ['Date', 'Type', 'Category', 'Account', 'Amount', 'Notes'];
    const columnWidths = [80, 60, 100, 90, 70, 150];

    doc.setFontSize(11);
    headers.forEach((label, index) => {
      doc.text(label, margin + columnWidths.slice(0, index).reduce((acc, width) => acc + width, 0), cursorY);
    });
    cursorY += 18;

    transactions.forEach((t) => {
      if (cursorY + rowHeight > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }

      const row = [
        format(parseISO(t.date), 'MMM dd, yyyy'),
        t.type,
        t.category,
        t.account,
        `${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}`,
        t.notes || ''
      ];

      let cursorX = margin;
      row.forEach((cell, index) => {
        const text = String(cell);
        const wrapped = doc.splitTextToSize(text, columnWidths[index]);
        doc.text(wrapped, cursorX, cursorY);
        cursorX += columnWidths[index];
      });
      cursorY += rowHeight * Math.max(1, Math.ceil(doc.splitTextToSize(row[5] as string, columnWidths[5]).length));
    });

    doc.save('fintrack-transactions.pdf');
    setImportMessage('Transactions exported to PDF.');
  };

  const exportDataJSON = () => {
    const payload = { transactions, budgets, recurringTransactions, accounts };
    downloadFile('fintrack-data.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8;');
    setImportMessage('Transaction and budget data exported to JSON.');
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        const payload = JSON.parse(text);

        if (!payload || typeof payload !== 'object') {
          throw new Error('Invalid file format.');
        }

        const importedTransactions = Array.isArray(payload.transactions)
          ? payload.transactions.map((t: any) => ({
              id: typeof t.id === 'string' && t.id ? t.id : crypto.randomUUID(),
              type: t.type === 'income' ? 'income' : 'expense',
              category: typeof t.category === 'string' ? t.category : 'Other Expense',
              account: typeof t.account === 'string' ? t.account : accounts[0] ?? 'Cash',
              amount: typeof t.amount === 'number' ? t.amount : Number(t.amount) || 0,
              date: typeof t.date === 'string' ? t.date : format(new Date(), 'yyyy-MM-dd'),
              notes: typeof t.notes === 'string' ? t.notes : '',
            }))
          : [];

        const existingIds = new Set(transactions.map((t) => t.id));
        const newTransactions = importedTransactions.filter((t) => !existingIds.has(t.id));

        setTransactions((prev) => [...newTransactions, ...prev]);

        if (Array.isArray(payload.budgets)) {
          const merged = new Map<Category, Budget>(budgets.map((b) => [b.category, b]));
          payload.budgets.forEach((b: any) => {
            if (typeof b.category === 'string' && typeof b.limit === 'number') {
              merged.set(b.category, { category: b.category, limit: b.limit });
            }
          });
          setBudgets(Array.from(merged.values()));
        }

        if (Array.isArray(payload.accounts)) {
          const mergedAccounts = Array.from(new Set([...accounts, ...payload.accounts.filter((a: any) => typeof a === 'string')]));
          setAccounts(mergedAccounts);
        }

        if (Array.isArray(payload.recurringTransactions)) {
          const existingRecurring = new Map<string, RecurringTransaction>(recurringTransactions.map((r) => [r.id, r]));
          payload.recurringTransactions.forEach((r: any) => {
            if (
              typeof r.id === 'string' &&
              typeof r.category === 'string' &&
              typeof r.type === 'string' &&
              typeof r.frequency === 'string' &&
              typeof r.nextDate === 'string' &&
              typeof r.amount === 'number' &&
              typeof r.account === 'string'
            ) {
              existingRecurring.set(r.id, {
                id: r.id,
                amount: r.amount,
                category: r.category,
                account: r.account,
                notes: typeof r.notes === 'string' ? r.notes : '',
                type: r.type === 'income' ? 'income' : 'expense',
                frequency: ['daily', 'weekly', 'monthly', 'yearly', 'one-time'].includes(r.frequency) ? r.frequency : 'one-time',
                nextDate: r.nextDate,
                enabled: typeof r.enabled === 'boolean' ? r.enabled : true,
              });
            }
          });
          setRecurringTransactions(Array.from(existingRecurring.values()));
        }

        setImportMessage('Data imported successfully.');
      } catch (error) {
        setImportMessage('Failed to import data. Please use a valid FinTrack JSON file.');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
    setDeletingTransactionId(null);
  };

  const handleUpdateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTransaction) return;
    
    setTransactions(transactions.map(t => 
      t.id === editingTransaction.id ? editingTransaction : t
    ));
    setEditingTransaction(null);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('hero')}>
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200 dark:shadow-none">
                <Wallet size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">FinTrack</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('dashboard')} className="text-sm font-medium hover:text-emerald-600 transition-colors text-slate-600 dark:text-slate-300">Dashboard</button>
              <button onClick={() => scrollToSection('features')} className="text-sm font-medium hover:text-emerald-600 transition-colors text-slate-600 dark:text-slate-300">Features</button>
              <button onClick={() => scrollToSection('history')} className="text-sm font-medium hover:text-emerald-600 transition-colors text-slate-600 dark:text-slate-300">History</button>
              <button onClick={() => scrollToSection('budget')} className="text-sm font-medium hover:text-emerald-600 transition-colors text-slate-600 dark:text-slate-300">Budget</button>
              
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-2" />
              
              <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
                >
                  <Bell size={20} className="text-slate-600 dark:text-slate-300" />
                  {budgetAlerts.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full" />
                  )}
                </button>

                <AnimatePresence>
                  {isNotificationsOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsNotificationsOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full right-0 mt-4 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-20 overflow-hidden"
                      >
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                          <h4 className="font-bold">Notifications</h4>
                          <span className="text-xs font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500">
                            {budgetAlerts.length} New
                          </span>
                        </div>
                        <div className="max-h-96 overflow-y-auto custom-scrollbar">
                          {budgetAlerts.length > 0 ? (
                            budgetAlerts.map((alert) => (
                              <div key={alert.id} className="p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <div className="flex gap-3">
                                  <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                                    alert.severity === 'high' ? "bg-red-100 text-red-600" : "bg-yellow-100 text-yellow-600"
                                  )}>
                                    <AlertTriangle size={20} />
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-sm font-bold leading-tight">{alert.message}</p>
                                    <p className="text-xs text-slate-500">
                                      {formatCurrency(alert.spent)} spent of {formatCurrency(alert.limit)}
                                    </p>
                                    <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-2">
                                      <div 
                                        className={cn("h-full rounded-full", alert.severity === 'high' ? "bg-red-500" : "bg-yellow-500")}
                                        style={{ width: `${Math.min(alert.percent, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-12 text-center">
                              <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                                <Bell size={24} />
                              </div>
                              <p className="text-sm font-bold text-slate-500">All caught up!</p>
                              <p className="text-xs text-slate-400">No budget alerts at the moment.</p>
                            </div>
                          )}
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 text-center">
                          <button onClick={() => { setIsNotificationsOpen(false); scrollToSection('budget'); }} className="text-xs font-bold text-emerald-600 hover:underline">
                            Manage Budgets
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isDarkMode ? <Sun size={20} className="text-slate-600 dark:text-slate-300" /> : <Moon size={20} className="text-slate-600 dark:text-slate-300" />}
              </button>
              <Button onClick={() => scrollToSection('add-transaction')} className="px-6">Get Started</Button>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center gap-2">
              <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
                >
                  <Bell size={20} className="text-slate-600 dark:text-slate-300" />
                  {budgetAlerts.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full" />
                  )}
                </button>
              </div>
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 ml-2">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="px-4 py-6 flex flex-col gap-4">
                <button onClick={() => scrollToSection('dashboard')} className="text-left py-2 font-medium">Dashboard</button>
                <button onClick={() => scrollToSection('features')} className="text-left py-2 font-medium">Features</button>
                <button onClick={() => scrollToSection('history')} className="text-left py-2 font-medium">History</button>
                <button onClick={() => scrollToSection('budget')} className="text-left py-2 font-medium">Budget</button>
                <Button onClick={() => scrollToSection('add-transaction')} className="w-full">Add Transaction</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      
      {budgetAlerts.some(a => a.severity === 'high') && (
        <div className="bg-red-600 text-white py-2 px-4 text-center text-sm font-bold flex items-center justify-center gap-2 animate-pulse">
          <AlertTriangle size={16} />
          <span>Attention: You have exceeded one or more budget limits!</span>
          <button onClick={() => scrollToSection('budget')} className="underline ml-2 hover:text-red-100 transition-colors">
            Review Budgets
          </button>
        </div>
      )}

      <main>
        {/* Hero Section */}
        <section id="hero" className="relative overflow-hidden pt-20 pb-32 px-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10">
            <div className="absolute top-0 left-0 w-72 h-72 bg-emerald-400/20 blur-3xl rounded-full" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/20 blur-3xl rounded-full" />
          </div>

          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold tracking-wide text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 rounded-full">
                SMART MONEY MANAGEMENT
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
                Take Control of <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600">Your Paisa</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                Track income, manage expenses, and reach your savings goals with our intuitive dashboard. Financial freedom starts with awareness.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button onClick={() => scrollToSection('dashboard')} className="px-8 py-4 text-lg w-full sm:w-auto">
                  Start Tracking Now <ChevronRight size={20} />
                </Button>
                <Button variant="outline" onClick={() => scrollToSection('features')} className="px-8 py-4 text-lg w-full sm:w-auto">
                  Explore Features
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Dashboard Preview */}
        <section id="dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-2">Financial Overview</h2>
              <p className="text-slate-500 dark:text-slate-400">Your real-time spending and income summary.</p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Live Updates
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
              <Card className="relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                  <Wallet size={80} />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Balance</p>
                <h3 className={cn("text-3xl font-bold mb-4", balance >= 0 ? "text-slate-900 dark:text-white" : "text-red-500")}>
                  {formatCurrency(balance)}
                </h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className={cn("flex items-center gap-1 font-semibold", balance >= 0 ? "text-emerald-600" : "text-red-500")}>
                    {balance >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {balance >= 0 ? "+12.5%" : "-5.2%"}
                  </span>
                  <span className="text-slate-400">from last month</span>
                </div>
              </Card>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
              <Card className="relative overflow-hidden group border-l-4 border-l-emerald-500">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform text-emerald-500">
                  <TrendingUp size={80} />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Income</p>
                <h3 className="text-3xl font-bold mb-4 text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(totalIncome)}
                </h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <TrendingUp size={16} /> +8.4%
                  </span>
                  <span className="text-slate-400">vs last month</span>
                </div>
              </Card>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
              <Card className="relative overflow-hidden group border-l-4 border-l-red-500">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform text-red-500">
                  <TrendingDown size={80} />
                </div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Total Expenses</p>
                <h3 className="text-3xl font-bold mb-4 text-red-600 dark:text-red-400">
                  {formatCurrency(totalExpenses)}
                </h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-red-600 font-semibold flex items-center gap-1">
                    <TrendingDown size={16} /> +2.1%
                  </span>
                  <span className="text-slate-400">vs last month</span>
                </div>
              </Card>
            </motion.div>
          </div>

          <div className="mb-12">
            <div className="flex flex-col gap-6 mb-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="text-xl font-bold">Account Balances</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Track how each account is performing over time.</p>
              </div>
              <Card className="border border-slate-200 dark:border-slate-800 p-4 min-w-[260px] bg-slate-50 dark:bg-slate-950">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Transfers recorded</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white">{transferSummary.count}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Total moved: {formatCurrency(transferSummary.amount)}</p>
              </Card>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {accountBalances.map((acct) => (
                <Card key={acct.name} className="border-l-4 border-l-emerald-500">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{acct.name}</p>
                  <h4 className={cn("text-3xl font-bold", acct.balance >= 0 ? 'text-slate-900 dark:text-white' : 'text-red-500')}>
                    {formatCurrency(acct.balance)}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Current balance across this account</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            <Card>
              <div className="flex items-center justify-between mb-8">
                <h4 className="font-bold flex items-center gap-2">
                  <PieChartIcon className="text-emerald-500" size={20} />
                  Expenses by Category
                </h4>
                <select className="text-xs bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-2 py-1 outline-none">
                  <option>This Month</option>
                  <option>Last Month</option>
                </select>
              </div>
              <div className="h-[300px] w-full min-w-0 relative">
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%" debounce={100} minWidth={0} minHeight={0}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                      <PieChartIcon size={40} />
                    </div>
                    <p>No expense data to display</p>
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-8">
                <h4 className="font-bold flex items-center gap-2">
                  <BarChart3 className="text-blue-500" size={20} />
                  Monthly Trends
                </h4>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded-full" /> Income</div>
                  <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded-full" /> Expense</div>
                </div>
              </div>
              <div className="h-[300px] w-full min-w-0 relative">
                <ResponsiveContainer width="100%" height="100%" debounce={100} minWidth={0} minHeight={0}>
                  <BarChart data={barData}>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: isDarkMode ? '#fff' : '#000' }}
                      formatter={(value: number) => formatCurrency(value)}
                    />
                    <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-slate-100 dark:bg-slate-900/50 py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Everything you need to master your personal finances in one place.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Zap className="text-yellow-500" />,
                  title: "Instant Tracking",
                  desc: "Log your transactions in seconds with our streamlined entry form."
                },
                {
                  icon: <ShieldCheck className="text-emerald-500" />,
                  title: "Secure Data",
                  desc: "Your financial data stays on your device. We prioritize your privacy."
                },
                {
                  icon: <Target className="text-blue-500" />,
                  title: "Goal Setting",
                  desc: "Set monthly budgets and track your progress towards financial goals."
                },
                {
                  icon: <PieChartIcon className="text-purple-500" />,
                  title: "Visual Insights",
                  desc: "Understand your spending habits with beautiful, interactive charts."
                },
                {
                  icon: <CreditCard className="text-pink-500" />,
                  title: "Multi-Category",
                  desc: "Organize your finances with custom categories for better clarity."
                },
                {
                  icon: <Lightbulb className="text-orange-500" />,
                  title: "Smart Suggestions",
                  desc: "Get AI-powered tips on how to save more and spend wiser."
                }
              ].map((f, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -10 }}
                  className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800"
                >
                  <div className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Add Transaction Section */}
        <section id="add-transaction" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
            <div className="lg:col-span-2">
              <h2 className="text-4xl font-bold mb-6">Add Transaction</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                Log your daily expenses or income to keep your dashboard up to date. Consistent tracking is the first step to financial freedom.
              </p>
              
              <Card className="bg-emerald-600 dark:bg-emerald-600 text-white border-none">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Lightbulb size={24} />
                  </div>
                  <h4 className="font-bold text-xl">Quick Tip</h4>
                </div>
                <p className="text-emerald-50 mb-4">
                  "Try to log your expenses immediately after purchase. This ensures accuracy and helps you stay mindful of your daily budget."
                </p>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Star size={16} fill="white" />
                  Save an average of ₹5,000/month by tracking.
                </div>
              </Card>
            </div>

            <Card className="lg:col-span-3">
              <form onSubmit={handleAddTransaction} className="space-y-6">
                <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => { setType('expense'); setCategory('Food'); }}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                      type === 'expense' ? "bg-white dark:bg-slate-700 shadow-sm text-red-600" : "text-slate-500"
                    )}
                  >
                    <Minus size={16} /> Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => { setType('income'); setCategory('Salary'); }}
                    className={cn(
                      "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                      type === 'income' ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600" : "text-slate-500"
                    )}
                  >
                    <Plus size={16} /> Income
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Amount ($)</label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Category</label>
                    <CategoryDropdown
                      value={category}
                      onChange={setCategory}
                      categories={type === 'income' ? INCOME_CATEGORIES : [...EXPENSE_CATEGORIES, ...customCategories]}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Account</label>
                    <select
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                    >
                      {accounts.map((acct) => (
                        <option key={acct} value={acct}>{acct}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Notes (Optional)</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What was this for?"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Repeat</label>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurringFrequency)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                  >
                    <option value="one-time">One-time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>

                <Button type="submit" className="w-full py-4 text-lg">
                  Add {type === 'income' ? 'Income' : 'Expense'}
                </Button>
              </form>
            </Card>
          </div>
        </section>

        {/* Transaction History */}
        <section id="history" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Transaction History</h2>
              <p className="text-slate-500 dark:text-slate-400">Review and manage your past transactions.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <Filter size={16} className="text-slate-400" />
                <select 
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="bg-transparent text-sm outline-none border-none"
                >
                  <option value="all">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <PieChartIcon size={16} className="text-slate-400" />
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as any)}
                  className="bg-transparent text-sm outline-none border-none"
                >
                  <option value="All">All Categories</option>
                  {[...ALL_CATEGORIES, ...customCategories].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
                <Wallet size={16} className="text-slate-400" />
                <select
                  value={filterAccount}
                  onChange={(e) => setFilterAccount(e.target.value as 'All' | string)}
                  className="bg-transparent text-sm outline-none border-none"
                >
                  <option value="All">All Accounts</option>
                  {accounts.map((acct) => (
                    <option key={acct} value={acct}>{acct}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] items-end">
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 text-sm"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                />
                <input
                  type="date"
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={exportTransactionsCSV} className="text-sm">Export CSV</Button>
              <Button variant="outline" onClick={exportTransactionsPDF} className="text-sm">Export PDF</Button>
              <Button variant="outline" onClick={exportDataJSON} className="text-sm">Export JSON</Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="text-sm">Import JSON</Button>
              {importMessage && (
                <p className="text-sm text-slate-500 dark:text-slate-400">{importMessage}</p>
              )}
              <input
                type="file"
                accept=".json,application/json"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImportData}
              />
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-sm font-bold border-b border-slate-200 dark:border-slate-800">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Account</th>
                    <th className="px-6 py-4">Notes</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <AnimatePresence initial={false}>
                    {filteredTransactions.length > 0 ? (
                      filteredTransactions.map((t) => (
                        <motion.tr 
                          key={t.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group"
                        >
                          <td className="px-6 py-4 text-sm font-medium">{format(parseISO(t.date), 'MMM dd, yyyy')}</td>
                          <td className="px-6 py-4">
                            <span 
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                              style={{ backgroundColor: `${getCategoryColor(t.category)}20`, color: getCategoryColor(t.category) }}
                            >
                              {getCategoryIcon(t.category)}
                              {t.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                            {t.account}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 italic">
                            {t.notes || '—'}
                          </td>
                          <td className={cn(
                            "px-6 py-4 text-sm font-bold text-right",
                            t.type === 'income' ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                          )}>
                            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                              <button 
                                onClick={() => setEditingTransaction(t)}
                                className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                              >
                                <Pencil size={18} />
                              </button>
                              <button 
                                onClick={() => setDeletingTransactionId(t.id)}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center">
                          <div className="flex flex-col items-center justify-center text-slate-400 gap-4">
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                              <History size={40} />
                            </div>
                            <div>
                              <p className="font-bold text-slate-600 dark:text-slate-300">No transactions found</p>
                              <p className="text-sm">Try adding some or changing your filters.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </Card>
        </section>

        <section id="recurring" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Recurring Transactions</h2>
              <p className="text-slate-500 dark:text-slate-400">Manage automated expenses and income schedules for repeated transactions.</p>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Recurring items will generate new transactions automatically when due.
            </div>
          </div>

          {recurringTransactions.length > 0 ? (
            <div className="grid gap-6">
              {recurringTransactions.map((item) => (
                <Card key={item.id} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn("inline-flex items-center justify-center w-10 h-10 rounded-2xl", item.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600')}>
                        {item.type === 'income' ? <Plus size={18} /> : <Minus size={18} />}
                      </span>
                      <div>
                        <p className="font-bold">{item.category}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.frequency.replace('-', ' ')} • Next: {format(parseISO(item.nextDate), 'MMM dd, yyyy')}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">{item.notes || 'No notes provided.'}</p>
                    <p className={cn("font-bold", item.type === 'income' ? 'text-emerald-600' : 'text-red-600')}>
                      {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => handleToggleRecurring(item.id)} className="text-sm">
                      {item.enabled ? 'Disable' : 'Enable'}
                    </Button>
                    <Button variant="danger" onClick={() => handleRemoveRecurring(item.id)} className="text-sm">
                      Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <div className="text-center py-16">
                <p className="text-slate-500 dark:text-slate-400">No recurring transactions yet. Use the form above to create one.</p>
              </div>
            </Card>
          )}
        </section>

        <section id="accounts" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-2">Accounts</h2>
              <p className="text-slate-500 dark:text-slate-400">Add, remove, and manage the accounts you use for money tracking.</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <Card className="space-y-4">
                {accounts.map((acct) => {
                  const transactionCount = transactions.filter((t) => t.account === acct).length;
                  const recurringCount = recurringTransactions.filter((r) => r.account === acct).length;
                  return (
                    <div key={acct} className="flex items-center justify-between gap-3 p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div>
                        <p className="font-bold">{acct}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Used by {transactionCount} transaction(s){recurringCount > 0 ? ` and ${recurringCount} recurring item(s)` : ''}
                        </p>
                      </div>
                      <Button variant="danger" onClick={() => handleRemoveAccount(acct)} className="text-sm px-4 py-3">
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <form onSubmit={handleAddAccount} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Create New Account</label>
                    <input
                      type="text"
                      value={newAccountName}
                      onChange={(e) => setNewAccountName(e.target.value)}
                      placeholder="e.g. Savings, Wallet, Paytm"
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <Button type="submit" className="w-full py-4">Add Account</Button>
                </form>
              </Card>

              <Card>
                <form onSubmit={handleTransfer} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold">Transfer Between Accounts</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Move money from one account to another quickly and safely.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">From Account</label>
                      <select
                        value={transferFromAccount}
                        onChange={(e) => setTransferFromAccount(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                      >
                        {accounts.map((acct) => (
                          <option key={acct} value={acct}>{acct}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">To Account</label>
                      <select
                        value={transferToAccount}
                        onChange={(e) => setTransferToAccount(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                      >
                        {accounts.map((acct) => (
                          <option key={acct} value={acct}>{acct}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Amount</label>
                      <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Date</label>
                      <input
                        type="date"
                        value={transferDate}
                        onChange={(e) => setTransferDate(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Notes</label>
                      <input
                        type="text"
                        value={transferNotes}
                        onChange={(e) => setTransferNotes(e.target.value)}
                        placeholder="Optional memo"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <Button type="submit" className="w-full py-4">Record Transfer</Button>
                </form>
              </Card>
            </div>
          </div>
        </section>

        {/* Budget Planner */}
        <section id="budget" className="bg-slate-100 dark:bg-slate-900/50 py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
              <div>
                <h2 className="text-4xl font-bold mb-4">Budget Planner</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-xl">Set monthly limits for your expense categories and stay on track with visual progress bars.</p>
              </div>
              <Button 
                variant="outline" 
                className="bg-white dark:bg-slate-900"
                onClick={() => setIsBudgetModalOpen(true)}
              >
                <Target size={18} /> Edit Budgets
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {budgets.map((b) => {
                const spent = transactions
                  .filter(t => t.type === 'expense' && t.category === b.category)
                  .reduce((acc, t) => acc + t.amount, 0);
                const percent = Math.min((spent / b.limit) * 100, 100);
                const isOver = spent > b.limit;

                return (
                  <Card key={b.category} className="relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span style={{ color: getCategoryColor(b.category) }}>
                          {getCategoryIcon(b.category)}
                        </span>
                        <h4 className="font-bold">{b.category}</h4>
                      </div>
                      <span className={cn(
                        "text-xs font-bold px-2 py-1 rounded-md", 
                        isOver ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" : 
                        percent >= 80 ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400" :
                        "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                      )}>
                        {isOver ? "Over Budget" : percent >= 80 ? "Warning" : "On Track"}
                      </span>
                    </div>
                    <div className="flex items-end justify-between mb-2">
                      <span className="text-2xl font-bold">{formatCurrency(spent)}</span>
                      <span className="text-sm text-slate-400">of {formatCurrency(b.limit)}</span>
                    </div>
                    
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: `${percent}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={cn(
                          "h-full rounded-full",
                          percent > 90 ? "bg-red-500" : percent > 70 ? "bg-yellow-500" : "bg-emerald-500"
                        )}
                      />
                    </div>
                    
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isOver 
                        ? `You've exceeded your limit by ${formatCurrency(spent - b.limit)}` 
                        : `${formatCurrency(b.limit - spent)} remaining for this month`
                      }
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Insights Section */}
        <section id="insights" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1">
              <h2 className="text-3xl font-bold mb-6">Smart Insights</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
                Our AI analyzes your spending patterns to provide personalized suggestions for saving money and optimizing your budget.
              </p>
              <div className="flex items-center gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0">
                  <Zap size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-100">AI Powered</h4>
                  <p className="text-sm text-blue-700 dark:text-blue-300">Insights update automatically as you log transactions.</p>
                </div>
              </div>

              <div className="mt-8 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Yearly Summary</p>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Total Yearly Expenses</span>
                    <span className="font-bold text-red-600 dark:text-red-400">
                      {formatCurrency(yearlyData.reduce((acc, m) => acc + m.expense, 0))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Avg. Monthly Spend</span>
                    <span className="font-bold">
                      {formatCurrency(yearlyData.reduce((acc, m) => acc + m.expense, 0) / 12)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-8">
              {budgetAlerts.length > 0 && (
                <div className="grid grid-cols-1 gap-4">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Active Budget Alerts</h4>
                  {budgetAlerts.map((alert) => (
                    <div key={alert.id} className={cn(
                      "p-4 rounded-2xl border flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500",
                      alert.severity === 'high' ? "bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/30" : "bg-yellow-50 border-yellow-100 dark:bg-yellow-900/10 dark:border-yellow-900/30"
                    )}>
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        alert.severity === 'high' ? "bg-red-600 text-white" : "bg-yellow-500 text-white"
                      )}>
                        <AlertTriangle size={24} />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-slate-900 dark:text-white">{alert.message}</h5>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {formatCurrency(alert.spent)} spent of {formatCurrency(alert.limit)} ({Math.round(alert.percent)}%)
                        </p>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={() => scrollToSection('budget')}
                        className="hidden sm:flex px-4 py-2 text-xs"
                      >
                        Adjust Budget
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Long-term Trend Chart */}
              <Card className="p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h4 className="text-xl font-bold flex items-center gap-2">
                      <BarChart3 className="text-emerald-500" size={20} />
                      Long-term Spending Trend
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Monthly expense comparison over the last 12 months.</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 rounded-full text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                    <TrendingDown size={14} />
                    Yearly Overview
                  </div>
                </div>
                <div className="h-[300px] w-full min-w-0 relative">
                  <ResponsiveContainer width="100%" height="100%" debounce={100} minWidth={0} minHeight={0}>
                    <AreaChart data={yearlyData}>
                      <defs>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#334155' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        tickFormatter={(value) => `₹${value}`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: isDarkMode ? '#1e293b' : '#fff', 
                          borderRadius: '16px', 
                          border: 'none', 
                          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' 
                        }}
                        itemStyle={{ color: isDarkMode ? '#fff' : '#000', fontWeight: 'bold' }}
                        formatter={(value: number) => [formatCurrency(value), 'Expenses']}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="expense" 
                        stroke="#10b981" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorExpense)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Year-over-Year Comparison Chart */}
              <Card className="p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <h4 className="text-xl font-bold flex items-center gap-2">
                      <Repeat className="text-blue-500" size={20} />
                      Year-over-Year Comparison
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Comparing current year monthly expenses with the previous year.</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-bold">
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <span className="w-3 h-3 bg-emerald-500 rounded-full" />
                      {new Date().getFullYear()}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <span className="w-3 h-3 bg-slate-300 dark:bg-slate-600 rounded-full" />
                      {new Date().getFullYear() - 1}
                    </div>
                  </div>
                </div>
                <div className="h-[300px] w-full min-w-0 relative">
                  <ResponsiveContainer width="100%" height="100%" debounce={100} minWidth={0} minHeight={0}>
                    <LineChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#334155' : '#e2e8f0'} />
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        tickFormatter={(value) => `₹${value}`}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: isDarkMode ? '#1e293b' : '#fff', 
                          borderRadius: '16px', 
                          border: 'none', 
                          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' 
                        }}
                        itemStyle={{ color: isDarkMode ? '#fff' : '#000', fontWeight: 'bold' }}
                        formatter={(value: number) => [formatCurrency(value), 'Expenses']}
                      />
                      <Legend verticalAlign="top" height={36} iconType="circle" />
                      <Line 
                        type="monotone" 
                        dataKey="current" 
                        name={`${new Date().getFullYear()}`}
                        stroke="#10b981" 
                        strokeWidth={3}
                        dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: isDarkMode ? '#1e293b' : '#fff' }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="previous" 
                        name={`${new Date().getFullYear() - 1}`}
                        stroke="#94a3b8" 
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ r: 4, fill: '#94a3b8', strokeWidth: 2, stroke: isDarkMode ? '#1e293b' : '#fff' }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    title: "Subscription Alert",
                    desc: "You've spent ₹3,500 on streaming services this month. Consider consolidating to save ₹1,200.",
                    icon: <CreditCard className="text-purple-500" />,
                    color: "purple"
                  },
                  {
                    title: "Dining Out Trend",
                    desc: "Your 'Food' spending is 20% higher than last month. Try meal prepping this weekend!",
                    icon: <TrendingUp className="text-red-500" />,
                    color: "red"
                  },
                  {
                    title: "Savings Potential",
                    desc: "If you maintain your current spending, you'll reach your ₹5,00,000 goal in 4 months.",
                    icon: <Target className="text-emerald-500" />,
                    color: "emerald"
                  },
                  {
                    title: "Weekend Spending",
                    desc: "Most of your discretionary spending happens on Saturdays. Set a weekend limit?",
                    icon: <History className="text-blue-500" />,
                    color: "blue"
                  }
                ].map((insight, i) => (
                  <Card key={i} className="flex flex-col gap-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                        {insight.icon}
                      </div>
                      <h4 className="font-bold">{insight.title}</h4>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {insight.desc}
                    </p>
                    <button className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-auto flex items-center gap-1 hover:underline">
                      Learn more <ChevronRight size={12} />
                    </button>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-emerald-900 text-white py-24 px-4 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-10 left-10 w-64 h-64 border-4 border-white rounded-full" />
            <div className="absolute bottom-10 right-10 w-96 h-96 border-4 border-white rounded-full" />
          </div>

          <div className="max-w-7xl mx-auto text-center relative z-10">
            <h2 className="text-4xl font-bold mb-16">Trusted by Thousands</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                {
                  name: "Aarav Sharma",
                  role: "Freelance Designer",
                  text: "FinTrack helped me realize I was spending ₹5,000 a month on outside food! Now that money goes straight into my SIP."
                },
                {
                  name: "Priya Patel",
                  role: "Software Engineer",
                  text: "The visual charts are a game changer. I can finally see exactly where my money goes without spreadsheets."
                },
                {
                  name: "Rohan Gupta",
                  role: "Marketing Manager",
                  text: "Setting category budgets has kept me disciplined. I've saved more in the last 3 months than I did all last year."
                }
              ].map((t, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="flex gap-1 mb-6">
                    {[...Array(5)].map((_, i) => <Star key={i} size={20} fill="currentColor" className="text-yellow-400" />)}
                  </div>
                  <p className="text-xl italic mb-8 text-emerald-100 leading-relaxed">"{t.text}"</p>
                  <div className="w-12 h-12 bg-emerald-700 rounded-full mb-4 flex items-center justify-center font-bold text-xl">
                    {t.name.charAt(0)}
                  </div>
                  <h4 className="font-bold text-lg">{t.name}</h4>
                  <p className="text-emerald-400 text-sm">{t.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-950 pt-20 pb-10 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
                  <Wallet size={18} />
                </div>
                <span className="text-xl font-bold">FinTrack</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Empowering individuals to take control of their financial future through intuitive tracking and smart insights.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
                <li><button onClick={() => scrollToSection('dashboard')} className="hover:text-emerald-600 transition-colors">Dashboard</button></li>
                <li><button onClick={() => scrollToSection('features')} className="hover:text-emerald-600 transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('budget')} className="hover:text-emerald-600 transition-colors">Budget Planner</button></li>
                <li><button onClick={() => scrollToSection('insights')} className="hover:text-emerald-600 transition-colors">Smart Insights</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-slate-500 dark:text-slate-400">
                <li><a href="#" className="hover:text-emerald-600 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-emerald-600 transition-colors">Contact Support</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-6">Newsletter</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Get financial tips delivered to your inbox.</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Email address" 
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Button className="px-4">Join</Button>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 dark:border-slate-900 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
            <p>© 2026 FinTrack Inc. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300">Twitter</a>
              <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300">Instagram</a>
              <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editingTransaction && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg"
            >
              <Card className="relative">
                <button 
                  onClick={() => setEditingTransaction(null)}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={20} />
                </button>
                
                <h3 className="text-2xl font-bold mb-6">Edit Transaction</h3>
                
                <form onSubmit={handleUpdateTransaction} className="space-y-6">
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setEditingTransaction({ ...editingTransaction, type: 'expense', category: 'Food & Groceries' })}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                        editingTransaction.type === 'expense' ? "bg-white dark:bg-slate-700 shadow-sm text-red-600" : "text-slate-500"
                      )}
                    >
                      <Minus size={16} /> Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTransaction({ ...editingTransaction, type: 'income', category: 'Salary' })}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                        editingTransaction.type === 'income' ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600" : "text-slate-500"
                      )}
                    >
                      <Plus size={16} /> Income
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Amount (₹)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        value={editingTransaction.amount}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, amount: Number(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Category</label>
                      <CategoryDropdown
                        value={editingTransaction.category}
                        onChange={(cat) => setEditingTransaction({ ...editingTransaction, category: cat })}
                        categories={editingTransaction.type === 'income' ? INCOME_CATEGORIES : [...EXPENSE_CATEGORIES, ...customCategories]}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Account</label>
                      <select
                        value={editingTransaction.account}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, account: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                      >
                        {accounts.map((acct) => (
                          <option key={acct} value={acct}>{acct}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Date</label>
                      <input
                        type="date"
                        value={editingTransaction.date}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, date: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Notes</label>
                      <input
                        type="text"
                        value={editingTransaction.notes}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, notes: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Button variant="outline" onClick={() => setEditingTransaction(null)} className="flex-1">Cancel</Button>
                    <Button type="submit" className="flex-1">Save Changes</Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Budget Modal */}
      <AnimatePresence>
        {isBudgetModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg"
            >
              <Card className="relative">
                <button 
                  onClick={() => setIsBudgetModalOpen(false)}
                  className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X size={20} />
                </button>
                
                <h3 className="text-2xl font-bold mb-6">Edit Monthly Budgets</h3>
                
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {budgets.map((b) => (
                    <div key={b.category} className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <span style={{ color: getCategoryColor(b.category) }}>
                            {getCategoryIcon(b.category)}
                          </span>
                          {b.category}
                        </label>
                        <button 
                          onClick={() => handleRemoveBudget(b.category)}
                          className="text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                        <input
                          type="number"
                          value={b.limit}
                          onChange={(e) => handleUpdateBudget(b.category, Number(e.target.value))}
                          className="w-full pl-8 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold"
                        />
                      </div>
                    </div>
                  ))}

                  {/* Add New Budget Section */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h4 className="text-sm font-bold text-slate-500 mb-4 uppercase tracking-wider">Add New Budget</h4>
                    
                    <div className="space-y-4">
                      {/* From Predefined Categories */}
                      {EXPENSE_CATEGORIES.filter(cat => !budgets.some(b => b.category === cat)).length > 0 && (
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-400">Predefined Categories</label>
                          <select 
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                            onChange={(e) => {
                              const cat = e.target.value;
                              if (cat) handleAddBudget(cat, 1000);
                            }}
                            value=""
                          >
                            <option value="" disabled>Select a category...</option>
                            {EXPENSE_CATEGORIES
                              .filter(cat => !budgets.some(b => b.category === cat))
                              .map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))
                            }
                          </select>
                        </div>
                      )}

                      {/* Custom Category */}
                      <form onSubmit={handleAddCustomBudget} className="space-y-4 p-4 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                        <label className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">Create Custom Budget</label>
                        <div className="grid grid-cols-1 gap-3">
                          <input
                            type="text"
                            placeholder="Category Name (e.g. Gym, Coffee)"
                            value={newCustomCategory}
                            onChange={(e) => setNewCustomCategory(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm"
                          />
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                              <input
                                type="number"
                                placeholder="Limit"
                                value={newCustomCategoryLimit}
                                onChange={(e) => setNewCustomCategoryLimit(e.target.value)}
                                className="w-full pl-8 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all text-sm font-bold"
                              />
                            </div>
                            <Button type="submit" className="px-6">Add</Button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <Button onClick={() => setIsBudgetModalOpen(false)} className="w-full">Done</Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingTransactionId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm"
            >
              <Card className="text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle size={32} />
                </div>
                
                <h3 className="text-xl font-bold mb-2">Delete Transaction?</h3>
                <p className="text-slate-500 dark:text-slate-400 mb-8">
                  This action cannot be undone. Are you sure you want to remove this transaction?
                </p>
                
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setDeletingTransactionId(null)} 
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => deleteTransaction(deletingTransactionId)} 
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white border-none"
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
