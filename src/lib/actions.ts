
'use server';

import { z } from 'zod';
import { transactions, categories, cards } from './data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

const FormSchema = z.object({
  id: z.string(),
  amount: z.coerce.number(),
  description: z.string(),
  categoryId: z.string(),
  date: z.string(),
  type: z.enum(['income', 'expense']),
  cardId: z.string().optional(),
  place: z.string().optional(),
});

const CreateTransaction = FormSchema.omit({ id: true });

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

  transactions.push({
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
  redirect(path);
}

const UpdateTransaction = FormSchema;

export async function updateTransaction(id: string, formData: FormData) {
    const validatedFields = UpdateTransaction.safeParse(Object.fromEntries(formData.entries()));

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
        card,
        place,
    };
    
    const path = type === 'income' ? '/dashboard/income' : '/dashboard/expenses';
    revalidatePath(path);
    redirect(path);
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
}
