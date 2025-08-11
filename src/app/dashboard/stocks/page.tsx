import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { stocks } from "@/lib/data";
import { MoreHorizontal, PlusCircle, TrendingUp, TrendingDown, Landmark } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function StocksPage() {
    const totalInvestment = stocks.reduce((acc, stock) => acc + stock.purchasePrice * stock.shares, 0);
    const currentValue = stocks.reduce((acc, stock) => acc + stock.currentPrice * stock.shares, 0);
    const totalDividends = stocks.reduce((acc, stock) => acc + stock.dividends, 0);
    const totalProfitLoss = currentValue - totalInvestment;

    return (
        <div className="flex flex-col gap-8">
            <PageHeader title="Stock Portfolio" description="Track your investments and their performance.">
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Stock
                </Button>
            </PageHeader>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Investment</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${totalInvestment.toLocaleString()}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
                         {totalProfitLoss >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${currentValue.toLocaleString()}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Profit / Loss</CardTitle>
                         {totalProfitLoss >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold font-headline ${totalProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            ${totalProfitLoss.toLocaleString()}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Dividends</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline text-green-500">${totalDividends.toLocaleString()}</div>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Your Holdings</CardTitle>
                    <CardDescription>A detailed list of your stock investments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Stock</TableHead>
                                <TableHead>Shares</TableHead>
                                <TableHead>Purchase Price</TableHead>
                                <TableHead>Current Price</TableHead>
                                <TableHead className="text-right">Total Value</TableHead>
                                <TableHead className="text-right">P/L</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {stocks.map((stock) => {
                                const totalValue = stock.shares * stock.currentPrice;
                                const profitLoss = (stock.currentPrice - stock.purchasePrice) * stock.shares;
                                return (
                                <TableRow key={stock.id}>
                                    <TableCell className="font-medium">
                                        <div>{stock.name}</div>
                                        <div className="text-sm text-muted-foreground">{stock.ticker}</div>
                                    </TableCell>
                                    <TableCell>{stock.shares}</TableCell>
                                    <TableCell>${stock.purchasePrice.toLocaleString()}</TableCell>
                                    <TableCell>${stock.currentPrice.toLocaleString()}</TableCell>
                                    <TableCell className="text-right font-medium">${totalValue.toLocaleString()}</TableCell>
                                    <TableCell className={`text-right font-medium ${profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                        ${profitLoss.toLocaleString()}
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
                                            <DropdownMenuItem>Edit</DropdownMenuItem>
                                            <DropdownMenuItem>Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
