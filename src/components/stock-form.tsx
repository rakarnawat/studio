
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { createStock, updateStock } from '@/lib/actions';
import type { Stock } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  ticker: z.string().min(1, "Ticker is required.").max(5, "Ticker is too long.").toUpperCase(),
  shares: z.coerce.number().positive("Shares must be positive."),
  purchasePrice: z.coerce.number().positive("Purchase price must be positive."),
  currentPrice: z.coerce.number().positive("Current price must be positive."),
  dividends: z.coerce.number().min(0, "Dividends cannot be negative."),
});


type StockFormProps = {
  stock?: Stock;
  onFinished?: () => void;
};

export function StockForm({ stock, onFinished }: StockFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: stock?.name || '',
      ticker: stock?.ticker || '',
      shares: stock?.shares || undefined,
      purchasePrice: stock?.purchasePrice || undefined,
      currentPrice: stock?.currentPrice || undefined,
      dividends: stock?.dividends || 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
        formData.append(key, String(value));
    });

    if (stock) {
      formData.append('id', stock.id);
      await updateStock(stock.id, formData);
    } else {
      await createStock(formData);
    }
    onFinished?.();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Stock Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g. Apple Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="ticker"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Ticker Symbol</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g. AAPL" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
         <FormField
            control={form.control}
            name="shares"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Number of Shares</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="e.g. 10" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        <div className="grid grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Purchase Price ($)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g. 150.00" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
                <FormField
                control={form.control}
                name="currentPrice"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Current Price ($)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g. 210.00" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
         <FormField
            control={form.control}
            name="dividends"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Total Dividends ($)</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="e.g. 24.00" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        <Button type="submit" className="w-full">
          {stock ? 'Save Changes' : 'Add Stock'}
        </Button>
      </form>
    </Form>
  );
}
