import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check, Calendar, DollarSign } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getDbData } from "@/lib/data";
import { format } from "date-fns";
import { toZonedTime } from "date-fns-tz";

const invoices = [
    { id: 'inv-001', amount: '$250.00', date: 'Jan 20, 2024', status: 'Paid' },
    { id: 'inv-002', amount: '$150.00', date: 'Feb 20, 2024', status: 'Paid' },
    { id: 'inv-003', amount: '$350.00', date: 'Mar 20, 2024', status: 'Paid' },
    { id: 'inv-004', amount: '$450.00', date: 'Apr 20, 2024', status: 'Paid' },
    { id: 'inv-005', amount: '$550.00', date: 'May 20, 2024', status: 'Pending' },
];

export default async function BillingPage() {
  const { recurringBills } = await getDbData();
  const timeZone = 'UTC';

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Billing"
        description="Manage your subscription and billing details."
      />
      <div className="grid gap-8 md:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Subscription Plan</CardTitle>
            <CardDescription>You are on the Pro plan.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-headline">$49</span>
                <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="grid gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Unlimited Transactions
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Advanced Analytics
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                Priority Support
              </li>
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" variant="outline">Upgrade to Enterprise</Button>
          </CardFooter>
        </Card>
        <Card className="lg:col-span-2">
           <CardHeader>
                <CardTitle>Recurring Bills</CardTitle>
                <CardDescription>A list of your scheduled recurring payments.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Next Due Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recurringBills.map((bill) => (
                        <TableRow key={bill.id}>
                            <TableCell className="font-medium">{bill.description}</TableCell>
                            <TableCell><Badge variant="outline">{bill.category.name}</Badge></TableCell>
                            <TableCell>${bill.amount.toFixed(2)}</TableCell>
                            <TableCell>{format(toZonedTime(new Date(bill.nextDueDate), timeZone), "PPP")}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
       <Card>
            <CardHeader>
                <CardTitle>Billing History</CardTitle>
                <CardDescription>A record of your past payments.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                            <TableCell className="font-medium">{invoice.id}</TableCell>
                            <TableCell>{invoice.amount}</TableCell>
                            <TableCell>{invoice.date}</TableCell>
                            <TableCell>
                                <Badge variant={invoice.status === 'Paid' ? 'default' : 'secondary'} className={invoice.status === 'Paid' ? 'bg-green-700' : ''}>
                                    {invoice.status}
                                </Badge>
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
