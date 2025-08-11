
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { getDbData } from "@/lib/data";
import { ExpensesClient } from "@/components/expenses-client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transaction-form";

export default async function ExpensesPage() {
  const { transactions, categories, cards, friends } = await getDbData();
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Expenses" description="Manage and track your spending.">
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Expense</DialogTitle>
            </DialogHeader>
            <TransactionForm
              type="expense"
              categories={categories.filter((c) => c.type === 'expense')}
              cards={cards}
              friends={friends}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <ExpensesClient
        transactions={expenseTransactions}
        categories={categories}
        cards={cards}
        friends={friends}
      />
    </div>
  );
}
