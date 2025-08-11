
'use server';

import { z } from 'zod';
import { transactions, categories, cards, friends, stocks } from './data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Category, Friend, Card, Stock } from './types';


// ======== TRANSACTIONS ========

const TransactionFormSchema = z.object({
  id: z.string(),
  amount: z.coerce.number(),
  description: z.string(),
  categoryId: z.string(),
  date: z.string(),
  type: z.enum(['income', 'expense']),
  cardId: z.string().optional(),
  place: z.string().optional(),
});

const CreateTransaction = TransactionFormSchema.omit({ id: true });

export async function createTransaction(formData: FormData) {
  const validatedFields = CreateTransaction.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Transaction.',
    };
  }

  const { amount, description, categoryId, date, type, cardId, place } = validatedFields.data;
  const category = categories.find(c => c.id === categoryId);
  const card = cards.find(c => c.id === cardId);
  
  if (!category) {
    return { message: 'Invalid category.' };
  }

  transactions.unshift({
    id: `txn-${Date.now()}`,
    amount,
    description,
    category,
    date,
    type,
    card,
    place,
  });

  const path = type === 'income' ? '/dashboard/income' : '/dashboard/expenses';
  revalidatePath(path);
  revalidatePath('/dashboard');
}

export async function updateTransaction(id: string, formData: FormData) {
    const validatedFields = TransactionFormSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Missing Fields. Failed to Update Transaction.',
        };
    }

    const { amount, description, categoryId, date, type, cardId, place } = validatedFields.data;
    const category = categories.find(c => c.id === categoryId);
    const card = cards.find(c => c.id === cardId);

    if (!category) {
        return { message: 'Invalid category.' };
    }

    const transactionIndex = transactions.findIndex(t => t.id === id);
    if (transactionIndex === -1) {
        return { message: 'Transaction not found.' };
    }
    
    transactions[transactionIndex] = {
        ...transactions[transactionIndex],
        amount,
        description,
        category,
        date,
        type,
        card: cardId === 'no-card' ? undefined : card,
        place,
    };
    
    const path = type === 'income' ? '/dashboard/income' : '/dashboard/expenses';
    revalidatePath(path);
    revalidatePath('/dashboard');
}


export async function deleteTransaction(id: string) {
  const transactionIndex = transactions.findIndex(t => t.id === id);
  if (transactionIndex === -1) {
    return { message: 'Transaction not found.' };
  }

  const transactionType = transactions[transactionIndex].type;
  transactions.splice(transactionIndex, 1);
  
  const path = transactionType === 'income' ? '/dashboard/income' : '/dashboard/expenses';
  revalidatePath(path);
  revalidatePath('/dashboard');
}


// ======== CATEGORIES ========

const CategoryFormSchema = z.object({
  id: z.string(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  type: z.enum(['income', 'expense']),
});

const CreateCategory = CategoryFormSchema.omit({ id: true });
const UpdateCategory = CategoryFormSchema;

export async function createCategory(formData: FormData) {
  const validatedFields = CreateCategory.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Category.',
    };
  }

  const { name, type } = validatedFields.data;
  categories.unshift({
    id: `cat-${Date.now()}`,
    name,
    type,
  });

  revalidatePath('/dashboard/settings');
}

export async function updateCategory(id: string, formData: FormData) {
  const validatedFields = UpdateCategory.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Category.',
    };
  }

  const { name, type } = validatedFields.data;
  const categoryIndex = categories.findIndex(c => c.id === id);
  if (categoryIndex === -1) {
    return { message: 'Category not found.' };
  }

  categories[categoryIndex] = { ...categories[categoryIndex], name, type };
  revalidatePath('/dashboard/settings');
}

export async function deleteCategory(id: string) {
  const index = categories.findIndex(c => c.id === id);
  if (index > -1) {
    categories.splice(index, 1);
  }
  revalidatePath('/dashboard/settings');
}


// ======== FRIENDS ========

const FriendFormSchema = z.object({
  id: z.string(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
});

const CreateFriend = FriendFormSchema.omit({ id: true });
const UpdateFriend = FriendFormSchema;

export async function createFriend(formData: FormData) {
  const validatedFields = CreateFriend.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

  friends.unshift({
    id: `friend-${Date.now()}`,
    ...validatedFields.data
  });
  revalidatePath('/dashboard/settings');
}

export async function updateFriend(id: string, formData: FormData) {
  const validatedFields = UpdateFriend.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

  const index = friends.findIndex(f => f.id === id);
  if (index > -1) {
    friends[index] = { ...friends[index], ...validatedFields.data };
  }
  revalidatePath('/dashboard/settings');
}

export async function deleteFriend(id: string) {
  const index = friends.findIndex(f => f.id === id);
  if (index > -1) {
    friends.splice(index, 1);
  }
  revalidatePath('/dashboard/settings');
}


// ======== CARDS ========

const CardFormSchema = z.object({
  id: z.string(),
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  last4: z.string().length(4, { message: 'Must be 4 digits.' }).regex(/^\d{4}$/, { message: "Must be 4 digits." }),
  provider: z.enum(['visa', 'mastercard', 'amex']),
});

const CreateCard = CardFormSchema.omit({ id: true });
const UpdateCard = CardFormSchema;

export async function createCard(formData: FormData) {
  const validatedFields = CreateCard.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

  cards.unshift({
    id: `card-${Date.now()}`,
    ...validatedFields.data
  });
  revalidatePath('/dashboard/settings');
}

export async function updateCard(id: string, formData: FormData) {
  const validatedFields = UpdateCard.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

  const index = cards.findIndex(c => c.id === id);
  if (index > -1) {
    cards[index] = { ...cards[index], ...validatedFields.data };
  }
  revalidatePath('/dashboard/settings');
}

export async function deleteCard(id: string) {
  const index = cards.findIndex(c => c.id === id);
  if (index > -1) {
    cards.splice(index, 1);
  }
  revalidatePath('/dashboard/settings');
}


// ======== STOCKS ========

const StockFormSchema = z.object({
  id: z.string(),
  name: z.string().min(2, "Name must be at least 2 characters."),
  ticker: z.string().min(1, "Ticker is required.").max(5, "Ticker is too long."),
  shares: z.coerce.number().positive("Shares must be positive."),
  purchasePrice: z.coerce.number().positive("Purchase price must be positive."),
  currentPrice: z.coerce.number().positive("Current price must be positive."),
  dividends: z.coerce.number().min(0, "Dividends cannot be negative."),
});

const CreateStock = StockFormSchema.omit({ id: true });
const UpdateStock = StockFormSchema;

export async function createStock(formData: FormData) {
    const validatedFields = CreateStock.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

    stocks.unshift({
        id: `stock-${Date.now()}`,
        ...validatedFields.data
    });

    revalidatePath('/dashboard/stocks');
}

export async function updateStock(id: string, formData: FormData) {
    const validatedFields = UpdateStock.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

    const index = stocks.findIndex(s => s.id === id);
    if (index > -1) {
        stocks[index] = { ...stocks[index], ...validatedFields.data };
    }
    revalidatePath('/dashboard/stocks');
}

export async function deleteStock(id: string) {
    const index = stocks.findIndex(s => s.id === id);
    if (index > -1) {
        stocks.splice(index, 1);
    }
    revalidatePath('/dashboard/stocks');
}

export async function deleteItem(id: string, type: 'friend' | 'category' | 'card' | 'stock') {
    switch (type) {
        case 'friend':
            await deleteFriend(id);
            break;
        case 'category':
            await deleteCategory(id);
            break;
        case 'card':
            await deleteCard(id);
            break;
        case 'stock':
            await deleteStock(id);
            break;
    }
}
