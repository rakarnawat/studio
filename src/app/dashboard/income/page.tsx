
'use client';

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cards, categories, transactions } from "@/lib/data";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { useSearchParams } from "next/navigation";
import { toZonedTime } from "date-fns-tz";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transaction-form";
import { DeleteTransactionDialog } from "@/components/delete-transaction-dialog";
import type { Transaction } from "@/lib/types";

const timeZone = 'UTC';

export default function IncomePage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('query') || '';
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);

    const incomeTransactions = transactions
        .filter(t => t.type === 'income')
        .filter(t => t.description.toLowerCase().includes(query.toLowerCase()) || 
                     t.category.name.toLowerCase().includes(query.toLowerCase()));

    const openEditDialog = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setDialogOpen(true);
    }

    const handleDialogFinished = () => {
        setDialogOpen(false);
        setEditingTransaction(undefined);
    }

    return (
        <div className="flex flex-col gap-8">
            <PageHeader title="Income" description="Manage and track your earnings.">
                <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if(!open) setEditingTransaction(undefined)}}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Income
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingTransaction ? 'Edit Income' : 'Add Income'}</DialogTitle>
                        </DialogHeader>
                        <TransactionForm type="income" categories={categories} cards={cards} onFinished={handleDialogFinished} transaction={editingTransaction} />
                    </DialogContent>
                </Dialog>
            </PageHeader>
            <Card>
                <CardHeader>
                    <CardTitle>Your Income</CardTitle>
                    <CardDescription>Here is a list of your recent income sources.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {incomeTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">{transaction.description}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{transaction.category.name}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {format(toZonedTime(new Date(transaction.date), timeZone), "PPP")}
                                    </TableCell>
                                    <TableCell className="text-right font-medium text-green-500">
                                        +${transaction.amount.toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onSelect={() => openEditDialog(transaction)}>Edit</DropdownMenuItem>
                                            <DeleteTransactionDialog transactionId={transaction.id} />
                                        </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
