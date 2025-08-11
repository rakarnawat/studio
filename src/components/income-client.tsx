
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, TrendingUp, TrendingDown, DollarSign, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from "date-fns";
import { useSearchParams } from "next/navigation";
import { toZonedTime } from "date-fns-tz";
import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transaction-form";
import { DeleteTransactionDialog } from "@/components/delete-transaction-dialog";
import type { Transaction, Category, Card as CardType } from "@/lib/types";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Button } from "./ui/button";
import { DateRange } from "react-day-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { DataTablePagination } from "./data-table-pagination";

const timeZone = 'UTC';
const ITEMS_PER_PAGE = 10;

type SortConfig = {
    key: keyof Transaction | 'amount' | 'category';
    direction: 'ascending' | 'descending';
} | null;

type IncomeClientProps = {
    transactions: Transaction[];
    categories: Category[];
    cards: CardType[];
}

export function IncomeClient({ transactions: incomeTransactions, categories, cards }: IncomeClientProps) {
    const searchParams = useSearchParams();
    const query = searchParams.get('query') || '';
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'date', direction: 'descending' });
    const [filterType, setFilterType] = useState('all');
    const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
    const [currentPage, setCurrentPage] = useState(1);

    const filteredTransactions = useMemo(() => {
        let transactions = incomeTransactions.filter(
            (t) =>
            t.description.toLowerCase().includes(query.toLowerCase()) ||
            t.category.name.toLowerCase().includes(query.toLowerCase())
        );

        const now = new Date();
        if (filterType === 'month') {
            const start = startOfMonth(now);
            const end = endOfMonth(now);
            transactions = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end);
        } else if (filterType === 'last_month') {
            const lastMonth = subMonths(now, 1);
            const start = startOfMonth(lastMonth);
            const end = endOfMonth(lastMonth);
            transactions = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end);
        } else if (filterType === 'year') {
            const start = startOfYear(now);
            const end = endOfYear(now);
            transactions = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end);
        } else if (filterType === 'range' && dateRange?.from) {
            transactions = transactions.filter(t => {
                const date = new Date(t.date);
                return date >= dateRange.from! && date <= (dateRange.to || dateRange.from!);
            });
        }
        return transactions;
    }, [incomeTransactions, query, filterType, dateRange]);


    const sortedTransactions = useMemo(() => {
        let sortableItems = [...filteredTransactions];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                let aValue: any;
                let bValue: any;

                if (sortConfig.key === 'category') {
                    aValue = a.category.name;
                    bValue = b.category.name;
                } else {
                    aValue = a[sortConfig.key as keyof Transaction];
                    bValue = b[sortConfig.key as keyof Transaction];
                }

                if (aValue < bValue) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredTransactions, sortConfig]);

    const paginatedTransactions = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return sortedTransactions.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [sortedTransactions, currentPage]);

    const totalPages = Math.ceil(sortedTransactions.length / ITEMS_PER_PAGE);

    const requestSort = (key: keyof Transaction | 'amount' | 'category') => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
        setCurrentPage(1);
    };

    const openEditDialog = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setDialogOpen(true);
    }

    const handleDialogFinished = () => {
        setDialogOpen(false);
        setEditingTransaction(undefined);
    }

    const totalIncome = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
    const incomeLast30Days = incomeTransactions.filter(t => new Date(t.date) > subDays(new Date(), 30)).reduce((acc, t) => acc + t.amount, 0);
    const previous30Days = subDays(new Date(), 60);
    const incomePrevious30Days = incomeTransactions.filter(t => new Date(t.date) > previous30Days && new Date(t.date) < subDays(new Date(), 30)).reduce((acc, t) => acc + t.amount, 0);
    const trend = incomeLast30Days - incomePrevious30Days;

    const chartData = filteredTransactions.slice().sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(t => ({
        date: format(toZonedTime(new Date(t.date), timeZone), "MMM d"),
        income: t.amount
    }));

    const chartConfig = {
      income: {
        label: "Income",
        color: "hsl(var(--chart-2))",
      },
    } satisfies ChartConfig;

    return (
        <>
            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if(!open) setEditingTransaction(undefined)}}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingTransaction ? 'Edit Income' : 'Add Income'}</DialogTitle>
                    </DialogHeader>
                    <TransactionForm type="income" categories={categories} cards={cards} onFinished={handleDialogFinished} transaction={editingTransaction} />
                </DialogContent>
            </Dialog>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${totalIncome.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">For the selected period</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Income (Last 30 Days)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${incomeLast30Days.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">Compared to previous 30 days</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">30-Day Trend</CardTitle>
                        {trend >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-destructive" />}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold font-headline ${trend >= 0 ? 'text-green-500' : 'text-destructive'}`}>{trend >= 0 ? '+' : ''}${trend.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                        <p className="text-xs text-muted-foreground">Change in earnings</p>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Income Trend</CardTitle>
                    <CardDescription>A chart showing your income over time.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <AreaChart data={chartData} margin={{ left: -20, right: 20, top: 10, bottom: 0 }}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `$${value}`} />
                            <Tooltip content={<ChartTooltipContent formatter={(value) => `$${Number(value).toFixed(2)}`} />} />
                            <Area dataKey="income" type="monotone" fill="var(--color-income)" fillOpacity={0.4} stroke="var(--color-income)" />
                        </AreaChart>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Your Income</CardTitle>
                            <CardDescription>Here is a list of your recent income sources.</CardDescription>
                        </div>
                         <div className="flex items-center gap-2">
                            <Select value={filterType} onValueChange={(value) => {setFilterType(value); setCurrentPage(1);}}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Filter by date" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Time</SelectItem>
                                    <SelectItem value="month">This Month</SelectItem>
                                    <SelectItem value="last_month">Last Month</SelectItem>
                                    <SelectItem value="year">This Year</SelectItem>
                                    <SelectItem value="range">Date Range</SelectItem>
                                </SelectContent>
                            </Select>
                            {filterType === 'range' && (
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className="w-[300px] justify-start text-left font-normal"
                                >
                                    {dateRange?.from ? (
                                    dateRange.to ? (
                                        <>
                                        {format(dateRange.from, "LLL dd, y")} -{" "}
                                        {format(dateRange.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(dateRange.from, "LLL dd, y")
                                    )
                                    ) : (
                                    <span>Pick a date range</span>
                                    )}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    initialFocus
                                    mode="range"
                                    defaultMonth={dateRange?.from}
                                    selected={dateRange}
                                    onSelect={(range) => {setDateRange(range); setCurrentPage(1);}}
                                    numberOfMonths={2}
                                />
                                </PopoverContent>
                            </Popover>
                            )}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>
                                     <Button variant="ghost" onClick={() => requestSort('description')}>
                                        Description <ArrowUpDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost" onClick={() => requestSort('category')}>
                                        Category <ArrowUpDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableHead>
                                <TableHead>
                                     <Button variant="ghost" onClick={() => requestSort('date')}>
                                        Date <ArrowUpDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableHead>
                                <TableHead className="text-right">
                                    <Button variant="ghost" onClick={() => requestSort('amount')}>
                                        Amount <ArrowUpDown className="ml-2 h-4 w-4" />
                                    </Button>
                                </TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedTransactions.map((transaction) => (
                                <TableRow key={transaction.id}>
                                    <TableCell className="font-medium">{transaction.description}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{transaction.category.name}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {format(toZonedTime(new Date(transaction.date), timeZone), "PPP")}
                                    </TableCell>
                                    <TableCell className="text-right font-medium text-green-500">
                                        +${transaction.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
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
                <DataTablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </Card>
        </>
    );
}
