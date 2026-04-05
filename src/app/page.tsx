"use client";

import { useMemo } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { BookUser, CalendarDays, Users, Settings, Tractor, Warehouse } from "lucide-react";
import { format } from "date-fns";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ReminderCard } from "@/components/ReminderCard";
import { Separator } from "@/components/ui/separator";

function Reminders() {
  const { customers, entries, inAppRemindersEnabled, t } = useAppContext();

  const { pendingCustomers, anyEntryMadeToday } = useMemo(() => {
    const todayDateString = format(new Date(), 'yyyy-MM-dd');
    const entriesToday = entries.filter(e => e.date === todayDateString);
    const customersWithEntriesToday = new Set(entriesToday.map(e => e.customerId));
    const pendingCustomers = customers.filter(c => !customersWithEntriesToday.has(c.id));
    return { pendingCustomers, anyEntryMadeToday: entriesToday.length > 0 };
  }, [customers, entries]);

  if (!inAppRemindersEnabled) {
    return null;
  }
  
  const showReminders = anyEntryMadeToday && pendingCustomers.length > 0;

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-2 px-1">{t('pendingEntries')}</h2>
      <Carousel
        opts={{
          align: "start",
          dragFree: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-2">
          {showReminders ? (
            pendingCustomers.map((customer) => (
              <CarouselItem key={customer.id} className="pl-2 basis-4/5 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                <ReminderCard customer={customer} />
              </CarouselItem>
            ))
          ) : (
            <CarouselItem className="pl-2 basis-full">
               <Card className="flex items-center justify-center h-40 border-dashed">
                  <CardContent className="p-6 text-center">
                    {!anyEntryMadeToday ? (
                        <p className="text-destructive font-semibold">{t('noEntryToday')}</p>
                    ) : (
                        <p className="text-muted-foreground">{t('noPendingEntries')}</p>
                    )}
                  </CardContent>
                </Card>
            </CarouselItem>
          )}
        </CarouselContent>
      </Carousel>
    </div>
  );
}

export default function Home() {
  const { t } = useAppContext();

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">{t('home')}</h1>
        <Link href="/settings">
          <Button variant="outline" size="icon">
            <Settings className="h-6 w-6" />
          </Button>
        </Link>
      </div>

      <Reminders />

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

        <Separator className="my-4" />

        <Link href="/farmer-entry" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <Warehouse className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-xl font-bold">{t('farmerEntries')}</h2>
                    <p className="text-muted-foreground text-sm">{t('addTodaysPurchase')}</p>
                </div>
            </div>
          </Card>
        </Link>

        <Link href="/farmers" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <Tractor className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-xl font-bold">{t('farmerManagement')}</h2>
                    <p className="text-muted-foreground text-sm">{t('manageYourFarmers')}</p>
                </div>
            </div>
          </Card>
        </Link>

         <Link href="/farmer-summary" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <BookUser className="h-10 w-10 text-primary" />
                 <div>
                    <h2 className="text-xl font-bold">{t('purchaseSummary')}</h2>
                    <p className="text-muted-foreground text-sm">{t('viewMonthlyReports')}</p>
                </div>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
