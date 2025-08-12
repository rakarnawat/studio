
export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  password?: string;
};

export type Friend = {
  id: string;
  name: string;
  email: string;
};

export type Card = {
  id: string;
  name: string;
  last4: string;
  provider: 'visa' | 'mastercard' | 'amex';
};

export type Category = {
  id: string;
  name: string;
  type: 'expense' | 'income';
};

export type Stock = {
  id: string;
  ticker: string;
  name: string;
  shares: number;
  purchasePrice: number;
  currentPrice: number;
  dividends: number;
};

export type Transaction = {
  id: string;
  type: 'expense' | 'income';
  amount: number;
  description: string;
  category: Category;
  date: string;
  card?: Card;
  place?: string;
  splitWith?: Friend[];
};

export type RecurringBill = {
    id: string;
    description: string;
    amount: number;
    category: Category;
    frequency: 'monthly' | 'yearly';
    nextDueDate: string;
}

export type AppData = {
    user: User;
    friends: Friend[];
    cards: Card[];
    categories: Category[];
    transactions: Transaction[];
    stocks: Stock[];
    recurringBills: RecurringBill[];
}
