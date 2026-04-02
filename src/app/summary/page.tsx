"use client";

import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { User, Home, BookUser } from "lucide-react";

export default function SummaryListPage() {
  const { customers, t } = useAppContext();

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <Home className="w-4 h-4"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl font-bold">{t('monthlySummary')}</h1>
        </div>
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
            <Link href="/customers">
              <Button size="lg">
                {t('addCustomer')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <Link key={customer.id} href={`/summary/${customer.id}`} className="block">
                <Card className="hover:bg-muted/50 transition-colors h-full">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <User className="h-6 w-6 text-primary" />
                        </div>
                        {customer.name}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button className="w-full" variant="outline">{t('viewSummary')}</Button>
                    </CardContent>
                </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
