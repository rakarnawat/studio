
'use server';

import { AppData } from './types';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src', 'lib', 'db.json');

async function getInitialData(): Promise<AppData> {
    const categories = [
        { id: 'cat-1', name: 'Groceries', type: 'expense' as 'expense' },
        { id: 'cat-2', name: 'Salary', type: 'income' as 'income' },
        { id: 'cat-3', name: 'Restaurants', type: 'expense' as 'expense' },
        { id: 'cat-4', name: 'Utilities', type: 'expense' as 'expense' },
        { id: 'cat-5', name: 'Freelance', type: 'income' as 'income' },
        { id: 'cat-6', name: 'Transport', type: 'expense' as 'expense' },
        { id: 'cat-7', name: 'Entertainment', type: 'expense' as 'expense' },
        { id: 'cat-8', name: 'Rent', type: 'expense' as 'expense' },
        { id: 'cat-9', name: 'Internet', type: 'expense' as 'expense' },
    ];
    
    const cards = [
        { id: 'card-1', name: 'Chase Sapphire', last4: '1234', provider: 'visa' as 'visa' },
        { id: 'card-2', name: 'Amex Gold', last4: '5678', provider: 'amex' as 'amex' },
        { id: 'card-3', name: 'Citi DoubleCash', last4: '9012', provider: 'mastercard' as 'mastercard' },
    ];
    
    const friends = [
        { id: 'friend-1', name: 'Jane Smith', email: 'jane.s@example.com' },
        { id: 'friend-2', name: 'Sam Wilson', email: 'sam.w@example.com' },
        { id: 'friend-3', name: 'Maria Garcia', email: 'maria.g@example.com' },
    ];

    const transactions = [
        {
            id: 'txn-1', type: 'income' as 'income', amount: 5000, description: 'Monthly Salary',
            category: categories[1], date: '2024-07-01',
        },
        {
            id: 'txn-2', type: 'expense' as 'expense', amount: 150.75, description: 'Weekly Groceries',
            category: categories[0], date: '2024-07-02', card: cards[0], place: 'Whole Foods',
        },
        {
            id: 'txn-3', type: 'expense' as 'expense', amount: 80, description: 'Dinner with friends',
            category: categories[2], date: '2024-07-03', card: cards[1], place: 'Italiano Restaurant',
            splitWith: [friends[0], friends[1]],
        },
        {
            id: 'txn-4', type: 'expense' as 'expense', amount: 120, description: 'Electricity Bill',
            category: categories[3], date: '2024-07-05', card: cards[2],
        },
        {
            id: 'txn-5', type: 'income' as 'income', amount: 750, description: 'Freelance Project',
            category: categories[4], date: '2024-07-10',
        },
        {
            id: 'txn-6', type: 'expense' as 'expense', amount: 45.5, description: 'Movie tickets',
            category: categories[6], date: '2024-07-12', card: cards[1], place: 'AMC Theatres',
        },
        {
            id: 'txn-7', type: 'expense' as 'expense', amount: 25, description: 'Train ticket',
            category: categories[5], date: '2024-07-15', card: cards[0],
        },
    ];

    const stocks = [
        { id: 'stock-1', ticker: 'AAPL', name: 'Apple Inc.', shares: 10, purchasePrice: 150, currentPrice: 210, dividends: 24 },
        { id: 'stock-2', ticker: 'GOOGL', name: 'Alphabet Inc.', shares: 5, purchasePrice: 120, currentPrice: 180, dividends: 0 },
        { id: 'stock-3', ticker: 'MSFT', name: 'Microsoft Corp.', shares: 15, purchasePrice: 300, currentPrice: 450, dividends: 45 },
        { id: 'stock-4', ticker: 'TSLA', name: 'Tesla, Inc.', shares: 8, purchasePrice: 250, currentPrice: 180, dividends: 0 },
    ];

    const recurringBills = [
        { id: 'rb-1', description: 'Apartment Rent', amount: 1800, category: categories[7], frequency: 'monthly' as 'monthly', nextDueDate: '2024-08-01' },
        { id: 'rb-2', description: 'Internet Service', amount: 60, category: categories[8], frequency: 'monthly' as 'monthly', nextDueDate: '2024-07-25' },
        { id: 'rb-3', description: 'Electricity', amount: 120, category: categories[3], frequency: 'monthly' as 'monthly', nextDueDate: '2024-07-28' },
    ]
    
    return {
        user: {
            id: 'user-1', name: 'Alex Doe', email: 'alex.doe@example.com',
            password: 'password123',
            avatarUrl: 'https://placehold.co/100x100.png',
        },
        friends,
        cards,
        categories,
        transactions,
        stocks,
        recurringBills
    }
}

export async function readDb(): Promise<AppData> {
  try {
    if (fs.existsSync(dbPath)) {
      const jsonString = await fs.promises.readFile(dbPath, 'utf-8');
      if (jsonString) {
        return JSON.parse(jsonString);
      }
    }
  } catch (error) {
    console.error("Error reading or parsing db.json:", error);
  }
  
  // Fallback to initial data if file doesn't exist or is invalid
  const initialData = await getInitialData();
  await writeDb(initialData);
  return initialData;
}

export async function writeDb(data: AppData) {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    await fs.promises.writeFile(dbPath, jsonString, 'utf-8');
  } catch (error) {
    console.error("Error writing to db.json:", error);
  }
}

// Initialize db.json if it doesn't exist
async function initializeDb() {
    if (!fs.existsSync(dbPath)) {
        const initialData = await getInitialData();
        await writeDb(initialData);
    }
}

initializeDb().catch(console.error);
