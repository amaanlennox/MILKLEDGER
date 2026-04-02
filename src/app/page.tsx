"use client";

import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { BookUser, CalendarDays, Users, Settings } from "lucide-react";

export default function Home() {
  const { t } = useAppContext();

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('appName')}</h1>
        <Link href="/settings">
          <Button variant="outline" size="lg">
            <Settings className="mr-2 h-5 w-5" />
            {t('settings')}
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
        <Link href="/daily-entry" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <CalendarDays className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold">{t('dailyEntry')}</h2>
            <p className="text-muted-foreground mt-2">{t('addTodaysMilk')}</p>
          </Card>
        </Link>

        <Link href="/summary" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <BookUser className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold">{t('monthlySummary')}</h2>
            <p className="text-muted-foreground mt-2">{t('viewMonthlyReports')}</p>
          </Card>
        </Link>

        <Link href="/customers" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold">{t('customerManagement')}</h2>
            <p className="text-muted-foreground mt-2">{t('manageYourCustomers')}</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
