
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
import { MilkType } from "@/lib/types";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Switch } from "./ui/switch";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "@/components/ui/label";

interface LeftoverSaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LeftoverSaleDialog({ open, onOpenChange }: LeftoverSaleDialogProps) {
  const { addLeftoverSale, t } = useAppContext();
  const { toast } = useToast();
  const [priceMode, setPriceMode] = useState<'rate' | 'total'>('rate');

  const formSchema = z.object({
    milkType: z.enum(["cow", "buffalo"], { required_error: t('milkTypeRequired')}),
    quantity: z.coerce.number().min(0.01, { message: t('quantityRequired') }),
    rate: z.coerce.number().optional(),
    total: z.coerce.number().optional(),
    buyer: z.string().min(1, { message: "Buyer name is required" }),
    date: z.date(),
  }).refine(data => {
    if (priceMode === 'rate') return data.rate !== undefined && data.rate > 0;
    return data.total !== undefined && data.total > 0;
  }, {
    message: priceMode === 'rate' ? "Rate is required" : "Total amount is required",
    path: [priceMode],
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      milkType: "cow",
      quantity: 1,
      buyer: t('buyerNamePlaceholder'),
      date: new Date(),
    },
  });

  const watchedQuantity = form.watch('quantity');
  const watchedRate = form.watch('rate');
  const watchedTotal = form.watch('total');

  useEffect(() => {
    if (priceMode === 'rate' && watchedQuantity && watchedRate) {
      form.setValue('total', watchedQuantity * watchedRate);
    }
  }, [watchedQuantity, watchedRate, priceMode, form]);

  useEffect(() => {
    if (priceMode === 'total' && watchedQuantity && watchedTotal) {
        if (watchedQuantity > 0) {
            form.setValue('rate', watchedTotal / watchedQuantity);
        }
    }
  }, [watchedQuantity, watchedTotal, priceMode, form]);

  useEffect(() => {
    if (open) {
      form.reset({
        milkType: "cow",
        quantity: 1,
        buyer: t('buyerNamePlaceholder'),
        date: new Date(),
        rate: undefined,
        total: undefined,
      });
    }
  }, [open, form, t]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const finalTotal = priceMode === 'rate' ? (values.quantity * (values.rate || 0)) : (values.total || 0);
    const finalRate = priceMode === 'total' && values.quantity > 0 ? ((values.total || 0) / values.quantity) : (values.rate || 0);

    addLeftoverSale({
      milkType: values.milkType,
      quantity: values.quantity,
      rate: finalRate,
      total: finalTotal,
      buyer: values.buyer,
      date: format(values.date, 'yyyy-MM-dd'),
    });
    toast({ title: t('save'), description: t('leftoverSaleSuccess') });
    onOpenChange(false);
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl">{t('addLeftoverSale')}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            
            <FormField
              control={form.control}
              name="milkType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>{t('milkType')}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="cow" />
                        </FormControl>
                        <FormLabel className="font-normal">{t('cow')}</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="buffalo" />
                        </FormControl>
                        <FormLabel className="font-normal">{t('buffalo')}</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center space-x-2">
                <Label htmlFor="price-mode">{t('perLitre')}</Label>
                <Switch 
                    id="price-mode"
                    checked={priceMode === 'total'} 
                    onCheckedChange={(checked) => setPriceMode(checked ? 'total' : 'rate')}
                />
                <Label htmlFor="price-mode">{t('totalAmount')}</Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>{t('quantityInLitre')}</FormLabel>
                        <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                {priceMode === 'rate' ? (
                    <FormField
                        control={form.control}
                        name="rate"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>{t('ratePerLitre')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                {...field}
                                value={field.value ?? ''}
                                onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                              />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                ) : (
                    <FormField
                        control={form.control}
                        name="total"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>{t('totalAmount')}</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                {...field}
                                value={field.value ?? ''}
                                onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                               />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
            </div>

             <FormField
                control={form.control}
                name="buyer"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>{t('buyerName')}</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t('date')}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant={"outline"} className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[60]" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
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
