
"use client";

import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { User, Home, Tractor } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function SummaryListPage() {
  const { customers, farmers, t, isDataLoaded } = useAppContext();

  if (!isDataLoaded) {
    return (
      <div className="container mx-auto p-6 animate-pulse">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-10 w-64" />
          </div>
        </div>
        <Tabs defaultValue="customers" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
            </TabsList>
            <TabsContent value="customers" className="mt-4">
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-36 w-full rounded-lg" />
                ))}
              </div>
            </TabsContent>
        </Tabs>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
            <Link href="/" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <Home className="w-5 h-5"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold">{t('monthlySummary')}</h1>
        </div>
      </div>

      <Tabs defaultValue="customers" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="customers">{t('customers')}</TabsTrigger>
            <TabsTrigger value="farmers">{t('farmers')}</TabsTrigger>
        </TabsList>
        <TabsContent value="customers" className="mt-4">
          {customers.length === 0 ? (
            <Card className="text-center py-16">
              <CardHeader>
                <div className="mx-auto bg-secondary rounded-full p-6 w-fit">
                  <User className="h-16 w-16 text-muted-foreground"/>
                </div>
                <CardTitle className="mt-4 text-3xl">{t('noCustomers')}</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href="/customers">
                  <Button size="lg">
                    {t('addCustomer')}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {customers.map((customer) => (
                <Link key={customer.id} href={`/summary/${customer.id}`} className="block">
                    <Card className="hover:bg-muted/50 transition-colors h-full">
                        <CardHeader className="p-4">
                            <CardTitle className="flex items-center justify-between">
                              <div className="flex items-center gap-3 text-xl">
                                <div className="bg-primary/20 p-3 rounded-full">
                                    <User className="h-6 w-6 text-primary" />
                                </div>
                                {customer.name}
                              </div>
                              <Badge variant="outline" className="text-green-600 border-green-600">SALE</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <Button className="w-full">{t('viewSummary')}</Button>
                        </CardContent>
                    </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="farmers" className="mt-4">
          {farmers.length === 0 ? (
            <Card className="text-center py-16">
              <CardHeader>
                <div className="mx-auto bg-secondary rounded-full p-6 w-fit">
                  <Tractor className="h-16 w-16 text-muted-foreground"/>
                </div>
                <CardTitle className="mt-4 text-3xl">{t('noFarmers')}</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href="/farmers">
                  <Button size="lg">
                    {t('addFarmer')}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {farmers.map((farmer) => (
                <Link key={farmer.id} href={`/farmer-summary/${farmer.id}`} className="block">
                    <Card className="hover:bg-muted/50 transition-colors h-full">
                        <CardHeader className="p-4">
                            <CardTitle className="flex items-center justify-between">
                              <div className="flex items-center gap-3 text-xl">
                                <div className="bg-primary/20 p-3 rounded-full">
                                    <Tractor className="h-6 w-6 text-primary" />
                                </div>
                                {farmer.name}
                              </div>
                              <Badge variant="outline" className="text-orange-600 border-orange-600">PURCHASE</Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <Button className="w-full">{t('viewSummary')}</Button>
                        </CardContent>
                    </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
