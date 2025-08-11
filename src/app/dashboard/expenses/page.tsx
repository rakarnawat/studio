
'use client';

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
import { useEffect, useState } from "react";
import type { AppData } from "@/lib/types";

export default function ExpensesPage() {
  const [data, setData] = useState<AppData | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    getDbData().then(setData);
  }, []);

  if (!data) {
    return <div>Loading...</div>;
  }

  const { transactions, categories, cards, friends } = data;
  const expenseTransactions = transactions.filter((t) => t.type === 'expense');

  const handleDialogFinished = () => {
    setDialogOpen(false);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Expenses" description="Manage and track your spending.">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
              onFinished={handleDialogFinished}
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
