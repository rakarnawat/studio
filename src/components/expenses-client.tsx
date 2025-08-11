
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpDown,
  Users,
  Info,
  PlusCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from 'date-fns';
import { useSearchParams } from 'next/navigation';
import { toZonedTime } from 'date-fns-tz';
import { useState, useMemo, useEffect, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TransactionForm } from '@/components/transaction-form';
import { DeleteTransactionDialog } from '@/components/delete-transaction-dialog';
import type { Transaction, Category, Card as CardType, Friend } from '@/lib/types';
import {
  ChartContainer,
  ChartConfig,
} from '@/components/ui/chart';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import { Button } from './ui/button';
import { ChartTooltipContent } from './ui/chart';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { DateRange } from 'react-day-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { DataTablePagination } from './data-table-pagination';
import { getDbData } from '@/lib/data';


const timeZone = 'UTC';
const ITEMS_PER_PAGE = 10;

type SortConfig = {
  key: keyof Transaction | 'amount' | 'category' | 'card';
  direction: 'ascending' | 'descending';
} | null;

type ChartType = 'trend' | 'category' | 'description' | 'card';

type ExpensesClientProps = {
  initialTransactions: Transaction[];
  categories: Category[];
  cards: CardType[];
  friends: Friend[];
};

export function ExpensesClient({
  initialTransactions,
  categories,
  cards,
  friends
}: ExpensesClientProps) {
  const searchParams = useSearchParams();
  const query = searchParams.get('query') || '';
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<
    Transaction | undefined
  >(undefined);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'date',
    direction: 'descending',
  });
  const [activeChart, setActiveChart] = useState<ChartType>('trend');
  const [splitDetailsFriend, setSplitDetailsFriend] = useState<Friend | null>(null);

  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  const [isPending, startTransition] = useTransition();
  const [expenseTransactions, setExpenseTransactions] = useState(initialTransactions);

  const refreshData = () => {
    startTransition(async () => {
        const { transactions } = await getDbData();
        setExpenseTransactions(transactions.filter(t => t.type === 'expense'));
    });
  };

  const handleDialogFinished = () => {
    setDialogOpen(false);
    setEditingTransaction(undefined);
    refreshData();
  };

  const filteredTransactions = useMemo(() => {
    let transactions = expenseTransactions.filter(
        (t) =>
        t.description.toLowerCase().includes(query.toLowerCase()) ||
        t.category.name.toLowerCase().includes(query.toLowerCase()) ||
        (t.place && t.place.toLowerCase().includes(query.toLowerCase()))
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

  }, [expenseTransactions, query, filterType, dateRange])


  const sortedTransactions = useMemo(() => {
    let sortableItems = [...filteredTransactions];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'category') {
          aValue = a.category.name;
          bValue = b.category.name;
        } else if (sortConfig.key === 'card') {
          aValue = a.card?.name || '';
          bValue = b.card?.name || '';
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

  const requestSort = (
    key: keyof Transaction | 'amount' | 'category' | 'card'
  ) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === 'ascending'
    ) {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const openEditDialog = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setDialogOpen(true);
  };

  const totalExpenses = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
  const expensesLast30Days = expenseTransactions
    .filter((t) => new Date(t.date) > subDays(new Date(), 30))
    .reduce((acc, t) => acc + t.amount, 0);
  const previous30Days = subDays(new Date(), 60);
  const expensesPrevious30Days = expenseTransactions
    .filter(
      (t) =>
        new Date(t.date) > previous30Days &&
        new Date(t.date) < subDays(new Date(), 30)
    )
    .reduce((acc, t) => acc + t.amount, 0);
  const trend = expensesLast30Days - expensesPrevious30Days;

  const getChartData = () => {
    switch (activeChart) {
      case 'trend':
        return filteredTransactions
          .slice()
          .sort(
            (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
          )
          .map((t) => ({
            name: format(toZonedTime(new Date(t.date), timeZone), 'MMM d'),
            value: t.amount,
          }));
      case 'category':
        const byCategory = filteredTransactions.reduce(
          (acc, t) => {
            acc[t.category.name] = (acc[t.category.name] || 0) + t.amount;
            return acc;
          },
          {} as { [key: string]: number }
        );
        return Object.entries(byCategory).map(([name, value]) => ({
          name,
          value,
        }));
      case 'description':
        const byDescription = filteredTransactions.reduce(
          (acc, t) => {
            acc[t.description] = (acc[t.description] || 0) + t.amount;
            return acc;
          },
          {} as { [key: string]: number }
        );
        return Object.entries(byDescription).map(([name, value]) => ({
          name,
          value,
        }));
      case 'card':
        const byCard = filteredTransactions.reduce(
          (acc, t) => {
            const cardName = t.card?.name || 'N/A';
            acc[cardName] = (acc[cardName] || 0) + t.amount;
            return acc;
          },
          {} as { [key: string]: number }
        );
        return Object.entries(byCard).map(([name, value]) => ({ name, value }));
      default:
        return [];
    }
  };

  const chartData = getChartData();

  const chartConfig = {
    value: {
      label: 'Expense',
      color: 'hsl(var(--destructive))',
    },
  } satisfies ChartConfig;

  const expenseSplits = useMemo(() => {
    const splits: { [friendId: string]: { friend: Friend, totalOwed: number, transactions: Transaction[] } } = {};
    filteredTransactions.forEach(t => {
        if (t.splitWith && t.splitWith.length > 0) {
            const totalPeople = t.splitWith.length + 1;
            const amountPerPerson = t.amount / totalPeople;
            t.splitWith.forEach(friend => {
                if (!splits[friend.id]) {
                    splits[friend.id] = { friend: friend, totalOwed: 0, transactions: [] };
                }
                splits[friend.id].totalOwed += amountPerPerson;
                splits[friend.id].transactions.push(t);
            });
        }
    });
    return Object.values(splits);
  }, [filteredTransactions]);
  
  const friendSplitDetails = splitDetailsFriend ? expenseSplits.find(s => s.friend.id === splitDetailsFriend.id) : null;


  const renderChart = () => {
    if (activeChart === 'trend') {
      return (
        <AreaChart
          data={chartData}
          margin={{ left: -20, right: 20, top: 10, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            content={
              <ChartTooltipContent formatter={(value) => `$${Number(value).toFixed(2)}`} />
            }
          />
          <Area
            dataKey="value"
            type="monotone"
            fill="var(--color-value)"
            fillOpacity={0.4}
            stroke="var(--color-value)"
          />
        </AreaChart>
      );
    }
    return (
      <BarChart
        data={chartData}
        margin={{ left: -20, right: 20, top: 10, bottom: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          content={<ChartTooltipContent formatter={(value) => `$${Number(value).toFixed(2)}`} />}
        />
        <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
      </BarChart>
    );
  };
  
  if (isPending) {
    return (
        <div className="flex items-center justify-center h-64">
            <p>Loading...</p>
        </div>
    )
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">
              $
              {totalExpenses.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <p className="text-xs text-muted-foreground">For the selected period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Expenses (Last 30 Days)
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">
              $
              {expensesLast30Days.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              Compared to previous 30 days
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">30-Day Trend</CardTitle>
            {trend >= 0 ? (
              <TrendingUp className="h-4 w-4 text-destructive" />
            ) : (
              <TrendingDown className="h-4 w-4 text-green-500" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold font-headline ${
                trend >= 0 ? 'text-destructive' : 'text-green-500'
              }`}
            >
              {trend >= 0 ? '+' : ''}$
              {trend.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <p className="text-xs text-muted-foreground">Change in spending</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle>Expense Breakdown</CardTitle>
              <CardDescription>
                A chart showing your spending breakdown.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={activeChart === 'trend' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('trend')}
              >
                Trend
              </Button>
              <Button
                variant={activeChart === 'category' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('category')}
              >
                Category
              </Button>
              <Button
                variant={activeChart === 'description' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('description')}
              >
                Description
              </Button>
              <Button
                variant={activeChart === 'card' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveChart('card')}
              >
                Card
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
            {renderChart()}
          </ChartContainer>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
                <CardTitle>Your Expenses</CardTitle>
                <CardDescription>
                    Here is a list of your recent expenses.
                </CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
                    <TransactionForm
                      type="expense"
                      categories={categories.filter((c) => c.type === 'expense')}
                      cards={cards}
                      friends={friends}
                      onFinished={handleDialogFinished}
                      transaction={editingTransaction}
                    />
                  </DialogContent>
                </Dialog>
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
                  <Button
                    variant="ghost"
                    onClick={() => requestSort('description')}
                  >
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
                  <TableCell className="font-medium">
                    {transaction.description}
                    {transaction.splitWith && transaction.splitWith.length > 0 && <Users className="h-4 w-4 ml-2 inline text-muted-foreground" />}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{transaction.category.name}</Badge>
                  </TableCell>
                  <TableCell>
                    {format(
                      toZonedTime(new Date(transaction.date), timeZone),
                      'PPP'
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium text-red-500">
                    -$
                    {transaction.amount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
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
                        <DropdownMenuItem
                          onSelect={() => openEditDialog(transaction)}
                        >
                          Edit
                        </DropdownMenuItem>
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
      <Card>
        <CardHeader>
            <CardTitle>Expense Splits</CardTitle>
            <CardDescription>Amount owed to you by your friends.</CardDescription>
        </CardHeader>
        <CardContent>
            <Dialog open={!!splitDetailsFriend} onOpenChange={(open) => !open && setSplitDetailsFriend(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Split Details for {splitDetailsFriend?.name}</DialogTitle>
                    </DialogHeader>
                    {friendSplitDetails && (
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-right">Amount Owed</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {friendSplitDetails.transactions.map(t => {
                                    const amountPerPerson = t.amount / ((t.splitWith?.length || 0) + 1);
                                    return (
                                        <TableRow key={t.id}>
                                            <TableCell>{t.description}</TableCell>
                                            <TableCell>{format(toZonedTime(new Date(t.date), timeZone), 'PPP')}</TableCell>
                                            <TableCell className="text-right">${amountPerPerson.toFixed(2)}</TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                         </Table>
                    )}
                </DialogContent>
            </Dialog>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Friend</TableHead>
                        <TableHead className="text-right">Amount Owed</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {expenseSplits.map(split => (
                        <TableRow key={split.friend.id}>
                            <TableCell className="font-medium">{split.friend.name}</TableCell>
                            <TableCell className="text-right font-medium text-green-500">
                                ${split.totalOwed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2})}
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => setSplitDetailsFriend(split.friend)}>
                                    <Info className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {expenseSplits.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center text-muted-foreground">No expense splits yet.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
      </div>
    </>
  );
}
