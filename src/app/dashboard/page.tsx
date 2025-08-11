
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CircleDollarSign,
  CreditCard,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";
import { format, isFuture, parseISO } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { readDb } from "@/lib/db";
import { DashboardClient } from "@/components/dashboard-client";


export default async function Dashboard() {
  const db = await readDb();
  const { transactions, recurringBills } = db;

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const expenseByCategory = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => {
      const categoryName = t.category.name;
      if (!acc[categoryName]) {
        acc[categoryName] = { name: categoryName, value: 0, fill: '' };
      }
      acc[categoryName].value += t.amount;
      return acc;
    }, {} as { [key: string]: { name: string, value: number, fill: string } });

  const chartData = Object.values(expenseByCategory);
  const chartConfig = {
    value: {
      label: "Amount",
    },
    ...Object.fromEntries(
      chartData.map((cat, i) => [
        cat.name,
        { label: cat.name, color: `hsl(var(--chart-${(i % 5) + 1}))` },
      ])
    ),
  } satisfies ChartConfig;
  
  // Add fill color to chart data for rendering
  chartData.forEach(d => {
    d.fill = chartConfig[d.name]?.color;
  })

  const timeZone = 'UTC';
  const recentTransactions = transactions.slice(0, 6).map(transaction => ({
      ...transaction,
      date: format(toZonedTime(new Date(transaction.date), timeZone), "PPP"),
      amountFormatted: `${transaction.type === 'income' ? '+' : '-'} $${transaction.amount.toLocaleString()}`
  }));

  const nextBill = recurringBills
    .filter(bill => isFuture(parseISO(bill.nextDueDate)))
    .sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime())[0];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Welcome Back!" description="Here's a summary of your financial health." />
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">${balance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Your current available balance
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline text-green-500">${totalIncome.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              All-time income
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline text-red-500">${totalExpense.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              All-time expenses
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Bill</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {nextBill ? (
              <>
                <div className="text-2xl font-bold font-headline">${nextBill.amount.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">
                  {nextBill.description} due on {format(toZonedTime(new Date(nextBill.nextDueDate), timeZone), "MMM d")}
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No upcoming bills.</p>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              A list of your most recent income and expenses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <div className="font-medium">{transaction.description}</div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.date}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{transaction.category.name}</Badge>
                    </TableCell>
                    <TableCell
                      className={`text-right font-medium ${
                        transaction.type === "income"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {transaction.amountFormatted}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Expenses by Category</CardTitle>
            <CardDescription>A breakdown of your spending habits.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <DashboardClient chartData={chartData} chartConfig={chartConfig} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
