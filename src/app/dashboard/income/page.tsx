
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { getDbData } from "@/lib/data";
import { IncomeClient } from "@/components/income-client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transaction-form";

export default async function IncomePage() {
  const { transactions, categories, cards } = await getDbData();
  const incomeTransactions = transactions.filter((t) => t.type === 'income');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Income" description="Manage and track your earnings.">
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Income
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Income</DialogTitle>
            </DialogHeader>
            <TransactionForm
              type="income"
              categories={incomeCategories}
              cards={cards}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <IncomeClient
        transactions={incomeTransactions}
        categories={incomeCategories}
        cards={cards}
      />
    </div>
  );
}
