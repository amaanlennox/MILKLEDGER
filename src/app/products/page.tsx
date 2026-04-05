
"use client";

import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Home, User, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Customer, ProductType } from "@/lib/types";
import { ProductEntryDialog } from "@/components/ProductEntryDialog";

function CustomerListForProduct({ productType }: { productType: ProductType }) {
  const { customers, t } = useAppContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const handleAddProductEntry = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };

  if (customers.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground mb-4">{t('noCustomers')}</p>
        <Link href="/customers">
          <Button size="lg">{t('addCustomer')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {customers.map((customer) => (
          <Card key={customer.id}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{customer.name}</CardTitle>
               <Button size="icon" onClick={() => handleAddProductEntry(customer)}>
                    <Plus/>
                    <span className="sr-only">Add Entry</span>
                </Button>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground capitalize">
                    {customer.milkTypes.map(t).join(', ')}
                </p>
            </CardContent>
          </Card>
        ))}
      </div>
      {selectedCustomer && (
        <ProductEntryDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          customer={selectedCustomer}
          productType={productType}
        />
      )}
    </>
  );
}

export default function ProductsPage() {
  const { t } = useAppContext();

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
            <Link href="/" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <Home className="w-5 h-5"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold">{t('addProducts')}</h1>
        </div>
      </div>
      
      <Tabs defaultValue="paneer" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="paneer">{t('paneer')}</TabsTrigger>
            <TabsTrigger value="ghee">{t('ghee')}</TabsTrigger>
        </TabsList>
        <TabsContent value="paneer" className="mt-4">
            <Card>
                <CardHeader>
                    <CardTitle>{t('paneer')} {t('productEntry')}</CardTitle>
                    <CardDescription>{t('selectCustomerForProduct')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <CustomerListForProduct productType="paneer" />
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="ghee" className="mt-4">
             <Card>
                <CardHeader>
                    <CardTitle>{t('ghee')} {t('productEntry')}</CardTitle>
                    <CardDescription>{t('selectCustomerForProduct')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <CustomerListForProduct productType="ghee" />
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
