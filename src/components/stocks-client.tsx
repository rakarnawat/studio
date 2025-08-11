
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreHorizontal, TrendingUp, TrendingDown, Landmark, ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Stock } from "@/lib/types";
import { StockForm } from "@/components/stock-form";
import { DeleteDialog } from "@/components/delete-dialog";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { DataTablePagination } from "./data-table-pagination";

const ITEMS_PER_PAGE = 10;

type SortConfig = {
    key: keyof Stock;
    direction: 'ascending' | 'descending';
} | null;

type StocksClientProps = {
    stocks: Stock[];
}

export function StocksClient({ stocks }: StocksClientProps) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingStock, setEditingStock] = useState<Stock | undefined>(undefined);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'ascending' });
    const [currentPage, setCurrentPage] = useState(1);

    const sortedStocks = useMemo(() => {
        let sortableItems = [...stocks];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [stocks, sortConfig]);

    const paginatedStocks = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return sortedStocks.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [sortedStocks, currentPage]);

    const totalPages = Math.ceil(sortedStocks.length / ITEMS_PER_PAGE);

    const requestSort = (key: keyof Stock) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
        setCurrentPage(1);
    };

    const totalInvestment = stocks.reduce((acc, stock) => acc + stock.purchasePrice * stock.shares, 0);
    const currentValue = stocks.reduce((acc, stock) => acc + stock.currentPrice * stock.shares, 0);
    const totalDividends = stocks.reduce((acc, stock) => acc + stock.dividends, 0);
    const totalProfitLoss = currentValue - totalInvestment;

    const openEditDialog = (stock: Stock) => {
        setEditingStock(stock);
        setDialogOpen(true);
    }

    const handleDialogFinished = () => {
        setDialogOpen(false);
        setEditingStock(undefined);
    }

    const chartData = stocks.map(stock => ({
        name: stock.ticker,
        value: stock.currentPrice * stock.shares,
        fill: "hsl(var(--primary))"
    }));

    const chartConfig = {
        value: {
            label: "Total Value"
        },
        ...Object.fromEntries(stocks.map(stock => [stock.ticker, {label: stock.name, color: "hsl(var(--primary))"}]))
    } satisfies ChartConfig

    return (
        <>
            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if(!open) setEditingStock(undefined)}}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingStock ? 'Edit Stock' : 'Add Stock'}</DialogTitle>
                    </DialogHeader>
                    <StockForm stock={editingStock} onFinished={handleDialogFinished} />
                </DialogContent>
            </Dialog>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Investment</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${totalInvestment.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
                         {totalProfitLoss >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline">${currentValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Profit / Loss</CardTitle>
                         {totalProfitLoss >= 0 ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold font-headline ${totalProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            ${totalProfitLoss.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Dividends</CardTitle>
                        <Landmark className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-headline text-green-500">${totalDividends.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Portfolio Allocation</CardTitle>
                    <CardDescription>A breakdown of your portfolio by stock value.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                        <BarChart data={chartData} margin={{ left: -20, right: 20, top: 10, bottom: 0 }}>
                            <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                             <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `$${value}`}/>
                            <Tooltip cursor={false} content={<ChartTooltipContent formatter={(value) => `$${Number(value).toFixed(2)}`} />} />
                            <Bar dataKey="value" radius={8} />
                        </BarChart>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Your Holdings</CardTitle>
                    <CardDescription>A detailed list of your stock investments.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead><Button variant="ghost" onClick={() => requestSort('name')}>Stock <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                <TableHead><Button variant="ghost" onClick={() => requestSort('shares')}>Shares <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                <TableHead><Button variant="ghost" onClick={() => requestSort('purchasePrice')}>Purchase Price <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                <TableHead><Button variant="ghost" onClick={() => requestSort('currentPrice')}>Current Price <ArrowUpDown className="ml-2 h-4 w-4" /></Button></TableHead>
                                <TableHead>% Change</TableHead>
                                <TableHead className="text-right">Total Value</TableHead>
                                <TableHead className="text-right">P/L</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedStocks.map((stock) => {
                                const totalValue = stock.shares * stock.currentPrice;
                                const profitLoss = (stock.currentPrice - stock.purchasePrice) * stock.shares;
                                const percentageChange = stock.purchasePrice > 0 ? ((stock.currentPrice - stock.purchasePrice) / stock.purchasePrice) * 100 : 0;
                                return (
                                <TableRow key={stock.id}>
                                    <TableCell className="font-medium">
                                        <div>{stock.name}</div>
                                        <div className="text-sm text-muted-foreground">{stock.ticker}</div>
                                    </TableCell>
                                    <TableCell>{stock.shares}</TableCell>
                                    <TableCell>${stock.purchasePrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                    <TableCell>${stock.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                     <TableCell className={percentageChange >= 0 ? 'text-green-500' : 'text-red-500'}>
                                        <div className="flex items-center">
                                            {percentageChange >= 0 ? <ArrowUp className="h-4 w-4 mr-1" /> : <ArrowDown className="h-4 w-4 mr-1" />}
                                            {percentageChange.toFixed(2)}%
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-medium">${totalValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</TableCell>
                                    <TableCell className={`text-right font-medium ${profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                        ${profitLoss.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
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
                                            <DropdownMenuItem onSelect={() => openEditDialog(stock)}>Edit</DropdownMenuItem>
                                            <DeleteDialog itemType="stock" itemId={stock.id} itemName={stock.name} />
                                        </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                    </Table>
                </CardContent>
                <DataTablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </Card>
        </>
    );
}
