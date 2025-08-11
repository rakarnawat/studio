import { User, Friend, Card, Category, Stock, Transaction, AppData } from './types';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src', 'lib', 'db.json');

function readData(): AppData {
  try {
    if (fs.existsSync(dbPath)) {
      const jsonString = fs.readFileSync(dbPath, 'utf-8');
      return JSON.parse(jsonString);
    }
  } catch (error) {
    console.error("Error reading or parsing db.json:", error);
  }
  
  // Fallback to initial data if file doesn't exist or is invalid
  return getInitialData();
}

export function writeData(data: AppData) {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    fs.writeFileSync(dbPath, jsonString, 'utf-8');
  } catch (error) {
    console.error("Error writing to db.json:", error);
  }
}

function getInitialData(): AppData {
    const categories: Category[] = [
        { id: 'cat-1', name: 'Groceries', type: 'expense' },
        { id: 'cat-2', name: 'Salary', type: 'income' },
        { id: 'cat-3', name: 'Restaurants', type: 'expense' },
        { id: 'cat-4', name: 'Utilities', type: 'expense' },
        { id: 'cat-5', name: 'Freelance', type: 'income' },
        { id: 'cat-6', name: 'Transport', type: 'expense' },
        { id: 'cat-7', name: 'Entertainment', type: 'expense' },
    ];
    
    const cards: Card[] = [
        { id: 'card-1', name: 'Chase Sapphire', last4: '1234', provider: 'visa' },
        { id: 'card-2', name: 'Amex Gold', last4: '5678', provider: 'amex' },
        { id: 'card-3', name: 'Citi DoubleCash', last4: '9012', provider: 'mastercard' },
    ];
    
    const friends: Friend[] = [
        { id: 'friend-1', name: 'Jane Smith', email: 'jane.s@example.com' },
        { id: 'friend-2', name: 'Sam Wilson', email: 'sam.w@example.com' },
        { id: 'friend-3', name: 'Maria Garcia', email: 'maria.g@example.com' },
    ];

    const transactions: Transaction[] = [
        {
            id: 'txn-1', type: 'income', amount: 5000, description: 'Monthly Salary',
            category: categories[1], date: '2024-07-01',
        },
        {
            id: 'txn-2', type: 'expense', amount: 150.75, description: 'Weekly Groceries',
            category: categories[0], date: '2024-07-02', card: cards[0], place: 'Whole Foods',
        },
        {
            id: 'txn-3', type: 'expense', amount: 80, description: 'Dinner with friends',
            category: categories[2], date: '2024-07-03', card: cards[1], place: 'Italiano Restaurant',
            splitWith: [friends[0], friends[1]],
        },
        {
            id: 'txn-4', type: 'expense', amount: 120, description: 'Electricity Bill',
            category: categories[3], date: '2024-07-05', card: cards[2],
        },
        {
            id: 'txn-5', type: 'income', amount: 750, description: 'Freelance Project',
            category: categories[4], date: '2024-07-10',
        },
        {
            id: 'txn-6', type: 'expense', amount: 45.5, description: 'Movie tickets',
            category: categories[6], date: '2024-07-12', card: cards[1], place: 'AMC Theatres',
        },
        {
            id: 'txn-7', type: 'expense', amount: 25, description: 'Train ticket',
            category: categories[5], date: '2024-07-15', card: cards[0],
        },
    ];

    const stocks: Stock[] = [
        { id: 'stock-1', ticker: 'AAPL', name: 'Apple Inc.', shares: 10, purchasePrice: 150, currentPrice: 210, dividends: 24 },
        { id: 'stock-2', ticker: 'GOOGL', name: 'Alphabet Inc.', shares: 5, purchasePrice: 120, currentPrice: 180, dividends: 0 },
        { id: 'stock-3', ticker: 'MSFT', name: 'Microsoft Corp.', shares: 15, purchasePrice: 300, currentPrice: 450, dividends: 45 },
        { id: 'stock-4', ticker: 'TSLA', name: 'Tesla, Inc.', shares: 8, purchasePrice: 250, currentPrice: 180, dividends: 0 },
    ];
    
    return {
        user: {
            id: 'user-1', name: 'Alex Doe', email: 'alex.doe@example.com',
            avatarUrl: 'https://placehold.co/100x100.png',
        },
        friends,
        cards,
        categories,
        transactions,
        stocks
    }
}


// Initialize db.json if it doesn't exist
if (!fs.existsSync(dbPath)) {
  writeData(getInitialData());
}

export const db = readData();
