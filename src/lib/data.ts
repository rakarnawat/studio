import type { AppData } from './types';
import data from './db.json';

// Since we are not using a real database, we can just cast the imported JSON.
// In a real application, you would fetch this data from a database.
export const db: AppData = data as AppData;
