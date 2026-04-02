"use client";

import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Plus, User, Settings } from "lucide-react";

export default function Home() {
  const { customers, t } = useAppContext();

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('customers')}</h1>
        <Link href="/settings">
          <Button variant="outline" size="lg">
            <Settings className="mr-2 h-5 w-5" />
            {t('settings')}
          </Button>
        </Link>
      </div>

      {customers.length === 0 ? (
        <Card className="text-center py-12">
          <CardHeader>
            <div className="mx-auto bg-secondary rounded-full p-4 w-fit">
              <User className="h-12 w-12 text-muted-foreground"/>
            </div>
            <CardTitle className="mt-4">{t('noCustomers')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/settings">
              <Button size="lg">
                <Plus className="mr-2 h-5 w-5" />
                {t('addCustomer')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Card key={customer.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  {customer.name}
                </CardTitle>
                <CardDescription>
                  {t('rate')}: ₹{customer.defaultRate}/{t('quantityInLitre').substring(0,1)}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow"></CardContent>
              <CardFooter className="flex justify-between gap-4">
                <Link href={`/summary/${customer.id}`} passHref className="flex-1">
                  <Button variant="outline" className="w-full text-base py-6">{t('viewSummary')}</Button>
                </Link>
                <Link href={`/entry/${customer.id}`} passHref className="flex-1">
                  <Button className="w-full text-base py-6">{t('dailyEntry')}</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
