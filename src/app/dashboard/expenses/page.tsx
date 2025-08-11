
'use client';

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { db } from "@/lib/data";
import { MoreHorizontal, PlusCircle, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, subDays } from "date-fns";
import { useSearchParams } from "next/navigation";
import { toZonedTime } from "date-fns-tz";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transaction-form";
import { DeleteTransactionDialog } from "@/components/delete-transaction-dialog";
import type { Transaction } from "@/lib/types";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const timeZone = 'UTC';

export default function ExpensesPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('query') || '';
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);

    const { transactions, categories, cards } = db;
    
    const expenseTransactions = transactions
        .filter(t => t.type === 'expense')
        .filter(t => t.description.toLowerCase().includes(query.toLowerCase()) || 
                     t.category.name.toLowerCase().includes(query.toLowerCase()) ||
                     (t.place && t.place.toLowerCase().includes(query.toLowerCase())));

    const openEditDialog = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setDialogOpen(true);
    }

    const handleDialogFinished = () => {
        setDialogOpen(false);
        setEditingTransaction(undefined);
    }

    const totalExpenses = expenseTransactions.reduce((acc, t) => acc + t.amount, 0);
    const expensesLast30Days = expenseTransactions.filter(t => new Date(t.date) > subDays(new Date(), 30)).reduce((acc, t) => acc + t.amount, 0);
    const previous30Days = subDays(new Date(), 60);
    const expensesPrevious30Days = expenseTransactions.filter(t => new Date(t.date) > previous30Days && new Date(t.date) < subDays(new Date(), 30)).reduce((acc, t) => acc + t.amount, 0);
    const trend = expensesLast30Days - expensesPrevious30Days;

    const chartData = expenseTransactions.slice().reverse().map(t => ({
        date: format(toZonedTime(new Date(t.date), timeZone), "MMM d"),
        expense: t.amount
    }));

    const chartConfig = {
      expense: {
        label: "Expense",
        color: "hsl(var(--destructive))",
      },
    } satisfies ChartConfig;

    return (
        <div className="flex flex-col gap-8">
            <PageHeader title="Expenses" description="Manage and track your spending.">
                 <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if(!open) setEditingTransaction(undefined)}}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Expense
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingTransaction ? 'Edit Expense' : 'Add Expense'}</DialogTitle>
                        </DialogHeader>
                        <TransactionForm type="expense" categories={categories} cards={cards} onFinished={handleDialogFinished} transaction={editingTransaction} />
                    </DialogContent>
                </Dialog>
            </PageHeader>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${totalExpenses.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">All-time spending</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Expenses (Last 30 Days)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${expensesLast30Days.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">Compared to previous 30 days</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">30-Day Trend</CardTitle>
                        {trend >= 0 ? <TrendingUp className="h-4 w-4 text-destructive" /> : <TrendingDown className="h-4 w-4 text-green-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold font-headline ${trend >= 0 ? 'text-destructive' : 'text-green-500'}`}>{trend >= 0 ? '+' : ''}${trend.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">Change in spending</p>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Expense Trend</CardTitle>
                    <CardDescription>A chart showing your spending over time.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <AreaChart data={chartData} margin={{ left: -20, right: 20, top: 10, bottom: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Area dataKey="expense" type="monotone" fill="var(--color-expense)" fillOpacity={0.4} stroke="var(--color-expense)" />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Your Expenses</CardTitle>
                    <CardDescription>Here is a list of your recent expenses.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Card</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {expenseTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">
                                        {transaction.description}
                                        {transaction.place && <div className="text-xs text-muted-foreground">{transaction.place}</div>}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{transaction.category.name}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {format(toZonedTime(new Date(transaction.date), timeZone), "PPP")}
                                    </TableCell>
                                    <TableCell>{transaction.card?.name || 'N/A'}</TableCell>
                                    <TableCell className="text-right font-medium text-red-500">
                                        -${transaction.amount.toLocaleString()}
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
