
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { getDbData } from "@/lib/data";
import { StocksClient } from "@/components/stocks-client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { StockForm } from "@/components/stock-form";

export default async function StocksPage() {
  const { stocks } = await getDbData();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Stock Portfolio" description="Track your investments and their performance.">
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Stock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Stock</DialogTitle>
            </DialogHeader>
            <StockForm />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <StocksClient stocks={stocks} />
    </div>
  );
}
