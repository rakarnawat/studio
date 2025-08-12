
'use server';

import { z } from 'zod';
import { readDb, writeDb } from './db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

// ======== AUTH ========
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, { message: 'Password is required.'}),
});

export async function login(prevState: { message: string }, formData: FormData) {
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { message: 'Invalid email or password.' };
  }
  
  const { email, password } = validatedFields.data;
  const db = await readDb();
  const user = db.user;

  if (user.email === email && user.password === password) {
    redirect('/dashboard');
  }

  return { message: 'Invalid email or password.' };
}

// ======== USER ========
const UserFormSchema = z.object({
    id: z.string(),
    name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
    email: z.string().email({ message: 'Please enter a valid email.' }),
    avatarUrl: z.string().url().optional(),
});

export async function updateUser(id: string, formData: FormData) {
    const validatedFields = UserFormSchema.safeParse(Object.fromEntries(formData.entries()));

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Missing Fields. Failed to Update User.',
        };
    }

    const { name, email, avatarUrl } = validatedFields.data;
    const data = await readDb();

    if (data.user.id === id) {
        data.user.name = name;
        data.user.email = email;
        if (avatarUrl) {
            data.user.avatarUrl = avatarUrl;
        }
    }

    await writeDb(data);
    revalidatePath('/dashboard/profile');
    revalidatePath('/dashboard');
}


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
  splitWith: z.array(z.string()).optional(),
});

const CreateTransaction = TransactionFormSchema.omit({ id: true });

export async function createTransaction(formData: FormData) {
  const rawFormData = {
      ...Object.fromEntries(formData.entries()),
      splitWith: formData.getAll('splitWith'),
  };
  const validatedFields = CreateTransaction.safeParse(rawFormData);
  
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Transaction.',
    };
  }

  const { amount, description, categoryId, date, type, cardId, place, splitWith: splitWithIds } = validatedFields.data;
  const data = await readDb();
  const category = data.categories.find(c => c.id === categoryId);
  const card = data.cards.find(c => c.id === cardId);
  const friendsToSplit = data.friends.filter(f => splitWithIds?.includes(f.id));
  
  if (!category) {
    return { message: 'Invalid category.' };
  }

  data.transactions.unshift({
    id: `txn-${Date.now()}`,
    amount,
    description,
    category,
    date,
    type,
    card,
    place,
    splitWith: friendsToSplit,
  });

  await writeDb(data);
  const path = type === 'income' ? '/dashboard/income' : '/dashboard/expenses';
  revalidatePath(path);
  revalidatePath('/dashboard');
}

export async function updateTransaction(id: string, formData: FormData) {
    const rawFormData = {
      ...Object.fromEntries(formData.entries()),
      splitWith: formData.getAll('splitWith'),
    };
    const validatedFields = TransactionFormSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: 'Missing Fields. Failed to Update Transaction.',
        };
    }

    const { amount, description, categoryId, date, type, cardId, place, splitWith: splitWithIds } = validatedFields.data;
    const data = await readDb();
    const category = data.categories.find(c => c.id === categoryId);
    const card = data.cards.find(c => c.id === cardId);
    const friendsToSplit = data.friends.filter(f => splitWithIds?.includes(f.id));

    if (!category) {
        return { message: 'Invalid category.' };
    }

    const transactionIndex = data.transactions.findIndex(t => t.id === id);
    if (transactionIndex === -1) {
        return { message: 'Transaction not found.' };
    }
    
    data.transactions[transactionIndex] = {
        ...data.transactions[transactionIndex],
        amount,
        description,
        category,
        date,
        type,
        card: cardId === 'no-card' ? undefined : card,
        place,
        splitWith: friendsToSplit,
    };
    
    await writeDb(data);
    const path = type === 'income' ? '/dashboard/income' : '/dashboard/expenses';
    revalidatePath(path);
    revalidatePath('/dashboard');
}


export async function deleteTransaction(id: string) {
  const data = await readDb();
  const transactionIndex = data.transactions.findIndex(t => t.id === id);
  if (transactionIndex === -1) {
    return { message: 'Transaction not found.' };
  }

  const transactionType = data.transactions[transactionIndex].type;
  data.transactions.splice(transactionIndex, 1);
  
  await writeDb(data);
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
  const data = await readDb();
  data.categories.unshift({
    id: `cat-${Date.now()}`,
    name,
    type,
  });

  await writeDb(data);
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
  const data = await readDb();
  const categoryIndex = data.categories.findIndex(c => c.id === id);
  if (categoryIndex === -1) {
    return { message: 'Category not found.' };
  }

  data.categories[categoryIndex] = { ...data.categories[categoryIndex], name, type };
  await writeDb(data);
  revalidatePath('/dashboard/settings');
}

export async function deleteCategory(id: string) {
  const data = await readDb();
  const index = data.categories.findIndex(c => c.id === id);
  if (index > -1) {
    data.categories.splice(index, 1);
  }
  await writeDb(data);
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
  const data = await readDb();
  data.friends.unshift({
    id: `friend-${Date.now()}`,
    ...validatedFields.data
  });
  await writeDb(data);
  revalidatePath('/dashboard/settings');
}

export async function updateFriend(id: string, formData: FormData) {
  const validatedFields = UpdateFriend.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };

  const data = await readDb();
  const index = data.friends.findIndex(f => f.id === id);
  if (index > -1) {
    data.friends[index] = { ...data.friends[index], ...validatedFields.data };
  }
  await writeDb(data);
  revalidatePath('/dashboard/settings');
}

export async function deleteFriend(id: string) {
  const data = await readDb();
  const index = data.friends.findIndex(f => f.id === id);
  if (index > -1) {
    data.friends.splice(index, 1);
  }
  await writeDb(data);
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
  const data = await readDb();
  data.cards.unshift({
    id: `card-${Date.now()}`,
    ...validatedFields.data
  });
  await writeDb(data);
  revalidatePath('/dashboard/settings');
}

export async function updateCard(id: string, formData: FormData) {
  const validatedFields = UpdateCard.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };
  const data = await readDb();
  const index = data.cards.findIndex(c => c.id === id);
  if (index > -1) {
    data.cards[index] = { ...data.cards[index], ...validatedFields.data };
  }
  await writeDb(data);
  revalidatePath('/dashboard/settings');
}

export async function deleteCard(id: string) {
  const data = await readDb();
  const index = data.cards.findIndex(c => c.id === id);
  if (index > -1) {
    data.cards.splice(index, 1);
  }
  await writeDb(data);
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
    const data = await readDb();
    data.stocks.unshift({
        id: `stock-${Date.now()}`,
        ...validatedFields.data
    });
    await writeDb(data);
    revalidatePath('/dashboard/stocks');
}

export async function updateStock(id: string, formData: FormData) {
    const validatedFields = UpdateStock.safeParse(Object.fromEntries(formData.entries()));
    if (!validatedFields.success) return { errors: validatedFields.error.flatten().fieldErrors };
    const data = await readDb();
    const index = data.stocks.findIndex(s => s.id === id);
    if (index > -1) {
        data.stocks[index] = { ...data.stocks[index], ...validatedFields.data };
    }
    await writeDb(data);
    revalidatePath('/dashboard/stocks');
}

export async function deleteStock(id: string) {
    const data = await readDb();
    const index = data.stocks.findIndex(s => s.id === id);
    if (index > -1) {
        data.stocks.splice(index, 1);
    }
    await writeDb(data);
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
