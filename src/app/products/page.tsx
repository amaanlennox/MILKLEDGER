
"use client";

import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Home, User, Plus, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Customer, ProductType } from "@/lib/types";
import { ProductEntryDialog } from "@/components/ProductEntryDialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function CustomerListForProduct({ productType }: { productType: ProductType }) {
  const { customers, t, isDataLoaded } = useAppContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchTerm(inputValue);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [inputValue]);

  const handleAddProductEntry = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };
  
  if (!isDataLoaded) {
    return (
      <div className="animate-pulse">
        <Skeleton className="h-10 w-full mb-6" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder={t('searchCustomer')}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="pl-10"
        />
      </div>
      {filteredCustomers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredCustomers.map((customer) => (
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
                      {(customer.milkTypes || []).map(t).join(', ')}
                  </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-center text-muted-foreground py-10">{t('noCustomersFound')}</p>
      )}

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
