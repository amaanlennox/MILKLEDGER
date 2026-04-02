"use client";

import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { BookUser, CalendarDays, Users, Settings } from "lucide-react";

export default function Home() {
  const { t } = useAppContext();

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold">{t('appName')}</h1>
        <Link href="/settings">
          <Button variant="outline" size="icon">
            <Settings className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-6">
        <Link href="/daily-entry" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <CalendarDays className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold">{t('dailyEntry')}</h2>
            <p className="text-muted-foreground mt-2 text-lg">{t('addTodaysMilk')}</p>
          </Card>
        </Link>

        <Link href="/summary" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <BookUser className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold">{t('monthlySummary')}</h2>
            <p className="text-muted-foreground mt-2 text-lg">{t('viewMonthlyReports')}</p>
          </Card>
        </Link>

        <Link href="/customers" className="block">
          <Card className="hover:bg-muted/50 transition-colors h-full flex flex-col justify-center text-center p-6">
            <Users className="h-16 w-16 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold">{t('customerManagement')}</h2>
            <p className="text-muted-foreground mt-2 text-lg">{t('manageYourCustomers')}</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
