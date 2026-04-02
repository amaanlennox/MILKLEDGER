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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">{t('appName')}</h1>
        <Link href="/settings">
          <Button variant="outline" size="icon">
            <Settings className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        <Link href="/daily-entry" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <CalendarDays className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-xl font-bold">{t('dailyEntry')}</h2>
                    <p className="text-muted-foreground text-sm">{t('addTodaysMilk')}</p>
                </div>
            </div>
          </Card>
        </Link>

        <Link href="/summary" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <BookUser className="h-10 w-10 text-primary" />
                 <div>
                    <h2 className="text-xl font-bold">{t('monthlySummary')}</h2>
                    <p className="text-muted-foreground text-sm">{t('viewMonthlyReports')}</p>
                </div>
            </div>
          </Card>
        </Link>

        <Link href="/customers" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <Users className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-xl font-bold">{t('customerManagement')}</h2>
                    <p className="text-muted-foreground text-sm">{t('manageYourCustomers')}</p>
                </div>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
