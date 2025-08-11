
'use server';

import type { AppData } from './types';
import { readDb } from './db';

// This is now a function that ensures data is fetched on the server.
export async function getDbData(): Promise<AppData> {
  const db = await readDb();
  return db;
}
