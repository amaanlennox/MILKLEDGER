"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import type { Customer } from "@/lib/types";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: Customer | null;
}

export function CustomerDialog({ open, onOpenChange, customer }: CustomerDialogProps) {
  const { addCustomer, updateCustomer, t } = useAppContext();
  const { toast } = useToast();

  const formSchema = z.object({
    name: z.string().min(1, { message: t('customerRequired') }),
    defaultQuantity: z.coerce.number().min(0).optional().default(0),
    defaultRate: z.coerce.number().min(0, { message: t('rateRequired') }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      defaultQuantity: 1,
      defaultRate: 0,
    },
  });

  useEffect(() => {
    if (open) {
      if (customer) {
        form.reset({
          name: customer.name,
          defaultQuantity: customer.defaultQuantity,
          defaultRate: customer.defaultRate,
        });
      } else {
        form.reset({
          name: "",
          defaultQuantity: 1,
          defaultRate: 50,
        });
      }
    }
  }, [customer, open, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (customer) {
      updateCustomer({ ...customer, ...values });
      toast({ title: t('save'), description: `${values.name} data updated.`});
    } else {
      addCustomer(values);
      toast({ title: t('save'), description: `${values.name} added.`});
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{customer ? t('editCustomer') : t('addCustomer')}</DialogTitle>
          <DialogDescription>
            {t('customerManagement')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('customerName')}</FormLabel>
                  <FormControl>
                    <Input placeholder={t('customerName')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="defaultQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('defaultMilkQuantity')}</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.1" placeholder="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="defaultRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('ratePerLitre')}</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t('cancel')}
              </Button>
              <Button type="submit">{t('save')}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
