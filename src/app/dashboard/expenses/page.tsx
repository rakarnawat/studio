
import { PageHeader } from "@/components/page-header";
import { getDbData } from "@/lib/data";
import { ExpensesClient } from "@/components/expenses-client";

export default async function ExpensesPage() {
  const { transactions, categories, cards, friends } = await getDbData();
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Expenses" description="Manage and track your spending."/>
      <ExpensesClient
        initialTransactions={expenseTransactions}
        categories={categories}
        cards={cards}
        friends={friends}
      />
    </div>
  );
}
