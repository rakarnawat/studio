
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Check, ChevronsUpDown } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Card, Category, Transaction, Friend } from '@/lib/types';
import { createTransaction, updateTransaction } from '@/lib/actions';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Badge } from './ui/badge';
import React from 'react';


const formSchema = z.object({
  description: z.string().min(2, {
    message: 'Description must be at least 2 characters.',
  }),
  amount: z.coerce.number().positive({ message: 'Amount must be positive.' }),
  categoryId: z.string().min(1, { message: 'Please select a category.' }),
  date: z.date({ required_error: 'Please select a date.' }),
  cardId: z.string().optional(),
  place: z.string().optional(),
  splitWith: z.array(z.string()).optional(),
});

type TransactionFormProps = {
  type: 'income' | 'expense';
  transaction?: Transaction;
  categories: Category[];
  cards: Card[];
  friends?: Friend[];
  onFinished?: () => void;
};

export function TransactionForm({ type, transaction, categories, cards, friends = [], onFinished }: TransactionFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: transaction?.description || '',
      amount: transaction?.amount || '',
      categoryId: transaction?.category.id || '',
      date: transaction?.date ? new Date(transaction.date) : new Date(),
      cardId: transaction?.card?.id || '',
      place: transaction?.place || '',
      splitWith: transaction?.splitWith?.map(f => f.id) || [],
    },
  });

  const filteredCategories = categories.filter((c) => c.type === type);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const formData = new FormData();
    formData.append('description', values.description);
    formData.append('amount', String(values.amount));
    formData.append('categoryId', values.categoryId);
    formData.append('date', format(values.date, 'yyyy-MM-dd'));
    formData.append('type', type);
    if (values.cardId) formData.append('cardId', values.cardId);
    if (values.place) formData.append('place', values.place);
    if (values.splitWith) {
        values.splitWith.forEach(friendId => {
            formData.append('splitWith', friendId);
        })
    }


    if (transaction) {
      formData.append('id', transaction.id);
      await updateTransaction(transaction.id, formData);
    } else {
      await createTransaction(formData);
    }
    onFinished?.();
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Coffee" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g. 5.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={`Select a ${type} category`} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {filteredCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        {type === 'expense' && (
          <>
            <FormField
              control={form.control}
              name="cardId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a card" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                       <SelectItem value="no-card">None</SelectItem>
                      {cards.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.name} (**** {card.last4})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="place"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Place (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Starbucks" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
                control={form.control}
                name="splitWith"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Split with (Optional)</FormLabel>
                         <MultiSelect
                            options={friends.map(f => ({ value: f.id, label: f.name }))}
                            selected={field.value || []}
                            onChange={field.onChange}
                            className="w-full"
                        />
                        <FormMessage />
                    </FormItem>
                )}
            />
          </>
        )}
        <Button type="submit" className="w-full">
          {transaction ? 'Save Changes' : `Add ${type}`}
        </Button>
      </form>
    </Form>
  );
}


// A custom multi-select component for the form
function MultiSelect({
  options,
  selected,
  onChange,
  className,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (value: string) => {
    onChange(
      selected.includes(value)
        ? selected.filter((item) => item !== value)
        : [...selected, value]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === options.length) {
      onChange([]);
    } else {
      onChange(options.map(o => o.value));
    }
  };


  const selectedLabels = selected.map(
    (value) => options.find((opt) => opt.value === value)?.label
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
          onClick={() => setOpen(!open)}
        >
          <div className="flex gap-1 flex-wrap">
            {selectedLabels.length > 0 ? (
                selectedLabels.map(label => <Badge key={label} variant="secondary">{label}</Badge>)
            ) : (
              "Select friends..."
            )}
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Search friends..." />
          <CommandList>
            <CommandEmpty>No friends found.</CommandEmpty>
            <CommandGroup>
                <CommandItem onSelect={handleSelectAll}>
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        selected.length === options.length ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    Select All
                </CommandItem>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  onSelect={(currentValue) => {
                    // We look up the option by the value that cmdk returns
                    // because the label is what's displayed to the user.
                    const opt = options.find(o => o.label.toLowerCase() === currentValue);
                    if (opt) {
                       handleSelect(opt.value);
                    }
                  }}
                  value={option.label}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      selected.includes(option.value) ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
