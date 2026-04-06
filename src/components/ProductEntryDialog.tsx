
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useAppContext } from "@/context/AppContext";
import type { Customer, ProductType } from "@/lib/types";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays } from 'date-fns';

interface ProductEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer;
  productType: ProductType;
}

export function ProductEntryDialog({ open, onOpenChange, customer, productType }: ProductEntryDialogProps) {
  const { addOrUpdateProductEntry, t } = useAppContext();
  const { toast } = useToast();

  const formSchema = z.object({
    quantity: z.coerce.number().min(0.01, { message: t('quantityRequired') }),
    price: z.number().min(0.01, { message: t('priceRequired') }),
    date: z.date(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantity: 0.5,
      price: undefined,
      date: new Date(),
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        quantity: 0.5,
        price: undefined,
        date: new Date(),
      });
    }
  }, [open, form]);
  
  const handleDateChange = (days: number) => {
    const currentDate = form.getValues('date');
    form.setValue('date', addDays(currentDate, days));
  };


  function onSubmit(values: z.infer<typeof formSchema>) {
    addOrUpdateProductEntry({
      customerId: customer.id,
      productType,
      quantity: values.quantity,
      price: values.price,
      date: format(values.date, 'yyyy-MM-dd'),
    });
    toast({ title: t('save'), description: `${t(productType)} entry for ${customer.name} saved.`});
    onOpenChange(false);
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl capitalize">{t(productType)} {t('productEntry')}</DialogTitle>
          <DialogDescription>{customer.name}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('quantityInKg')}</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('totalPrice')}</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01" 
                      placeholder={t('pricePlaceholder')}
                      {...field}
                      value={field.value ?? ''}
                      onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-center block">{t('date')}</FormLabel>
                  <div className="flex items-center justify-center gap-4 pt-2">
                      <Button variant="outline" size="icon" type="button" onClick={() => handleDateChange(-1)}>
                          <ChevronLeft className="h-5 w-5" />
                      </Button>
                      <span className="font-medium text-lg text-center w-40">{field.value ? format(field.value, "PPP") : ''}</span>
                      <Button variant="outline" size="icon" type="button" onClick={() => handleDateChange(1)}>
                          <ChevronRight className="h-5 w-5" />
                      </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="flex-col-reverse sm:flex-row gap-2 pt-4">
              <Button type="submit" size="lg" className="w-full sm:w-auto">{t('save')}</Button>
              <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
                {t('cancel')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
