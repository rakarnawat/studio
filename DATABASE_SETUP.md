# Connecting to a PostgreSQL Database

This document outlines the necessary steps to transition the application's data layer from the local `db.json` file to a PostgreSQL database.

## 1. Set Up Your PostgreSQL Database

Before you can connect the app, you need a running PostgreSQL instance. You can:
- Install PostgreSQL locally on your machine.
- Use a managed database service like [Google Cloud SQL](https://cloud.google.com/sql/docs/postgres), [Amazon RDS](https://aws.amazon.com/rds/postgresql/), or [Supabase](https://supabase.com/).

Once your database is running, you will need its connection string. It typically looks like this:
`postgres://USER:PASSWORD@HOST:PORT/DATABASE`

## 2. Create the Database Schema

Use a SQL client or the command line to connect to your database and run the contents of the `dbschema.sql` file located in the project root. This will create all the necessary tables, types, and relationships.

```bash
psql "YOUR_CONNECTION_STRING" -f dbschema.sql
```

## 3. Install a PostgreSQL Client Library

You need to add a PostgreSQL client library to the project to interact with the database from your Next.js application. A popular choice is `node-postgres` (package name `pg`).

```bash
npm install pg
npm install -D @types/pg
```

## 4. Modify the Code to Use PostgreSQL

The core logic for data access is currently located in `src/lib/db.ts`, `src/lib/data.ts`, and `src/lib/actions.ts`. You will need to modify these files to use your new database connection.

### Key Files to Edit:

#### A. `src/lib/db.ts` (or a new `db.ts` file)

This is where you should establish your database connection. Instead of reading a JSON file, you'll create a connection pool.

**Example `src/lib/db.ts`:**
```typescript
// src/lib/db.ts
import { Pool } from 'pg';

// It's recommended to use environment variables for your connection string
const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
});

export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
};

// Now, any file can import `db` and run queries.
// Example: import { db } from '@/lib/db';
// const { rows } = await db.query('SELECT * FROM users');
```

#### B. `src/lib/data.ts`

This file is responsible for fetching data for your pages. You need to rewrite `getDbData` to query your PostgreSQL database.

**Example `src/lib/data.ts`:**

```typescript
// src/lib/data.ts
'use server';

import { db } from './db'; // Assuming you created db.ts as shown above
import type { AppData } from './types';

// This function needs to be rewritten to fetch data from PostgreSQL
export async function getDbData(): Promise<AppData> {
  // This is a simplified example. You would need to write SQL queries
  // to fetch and structure data for each part of the AppData type.
  // This involves joining tables (e.g., transactions with categories).

  const userResult = await db.query('SELECT * FROM users WHERE id = $1', ['user-1']); // Example: Fetch a specific user
  const friendsResult = await db.query('SELECT * FROM friends');
  const cardsResult = await db.query('SELECT * FROM cards');
  // ... and so on for all other tables.

  const data: AppData = {
    user: userResult.rows[0],
    friends: friendsResult.rows,
    cards: cardsResult.rows,
    categories: (await db.query('SELECT * FROM categories')).rows,
    transactions: (await db.query('SELECT * FROM transactions /* ... with joins ... */')).rows,
    stocks: (await db.query('SELECT * FROM stocks')).rows,
    recurringBills: (await db.query('SELECT * FROM recurring_bills')).rows,
  };

  return data;
}
```

#### C. `src/lib/actions.ts`

All the server actions that perform Create, Update, or Delete (CUD) operations currently use `readDb()` and `writeDb()`. These need to be replaced with SQL `INSERT`, `UPDATE`, and `DELETE` statements.

**Example modification in `src/lib/actions.ts`:**

```typescript
// src/lib/actions.ts

// ... other imports
import { db } from './db'; // Your new db connection

// ...

// EXAMPLE: Rewriting createCategory
export async function createCategory(formData: FormData) {
  const validatedFields = CreateCategory.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    // ... error handling
  }

  const { name, type } = validatedFields.data;
  const newId = `cat-${Date.now()}`;

  // OLD LOGIC:
  // const data = await readDb();
  // data.categories.unshift({ id: newId, name, type });
  // await writeDb(data);

  // NEW POSTGRESQL LOGIC:
  try {
    await db.query(
      'INSERT INTO categories (id, name, type) VALUES ($1, $2, $3)',
      [newId, name, type]
    );
  } catch (error) {
    return { message: 'Database Error: Failed to Create Category.' };
  }

  revalidatePath('/dashboard/settings');
}
```

You would need to apply similar query-based logic to all other functions in `actions.ts` (`updateUser`, `createTransaction`, `deleteItem`, etc.).
