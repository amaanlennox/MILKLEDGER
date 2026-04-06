
"use client";

import { useMemo } from "react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { BookUser, CalendarDays, Users, Settings, Tractor, Package } from "lucide-react";
import { format, subDays } from "date-fns";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ReminderCard } from "@/components/ReminderCard";
import { FarmerReminderCard } from "@/components/FarmerReminderCard";
import { DailySummary } from "@/components/DailySummary";
import { MonthlyReport } from "@/components/MonthlyReport";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";

function DailyStatus() {
  const { customers, entries, farmers, farmerEntries, inAppRemindersEnabled, t } = useAppContext();

  const {
    anyEntryToday,
    areTodayEntriesComplete,
    areYesterdayEntriesComplete,
    pendingEntities,
  } = useMemo(() => {
    const today = new Date();
    const todayDateString = format(today, 'yyyy-MM-dd');
    const yesterdayDateString = format(subDays(today, 1), 'yyyy-MM-dd');

    // Today's status
    const customerEntriesToday = entries.filter(e => e.date === todayDateString);
    const customersWithEntriesToday = new Set(customerEntriesToday.map(e => e.customerId));
    const pendingCustomersToday = customers.filter(c => !customersWithEntriesToday.has(c.id));

    const farmerEntriesToday = farmerEntries.filter(e => e.date === todayDateString);
    const farmersWithEntriesToday = new Set(farmerEntriesToday.map(e => e.farmerId));
    const pendingFarmersToday = farmers.filter(f => !farmersWithEntriesToday.has(f.id));

    const anyEntryToday = customerEntriesToday.length > 0 || farmerEntriesToday.length > 0;
    const areTodayEntriesComplete = (customers.length > 0 || farmers.length > 0) && pendingCustomersToday.length === 0 && pendingFarmersToday.length === 0;

    // Yesterday's status
    const customerEntriesYesterday = entries.filter(e => e.date === yesterdayDateString);
    const customersWithEntriesYesterday = new Set(customerEntriesYesterday.map(e => e.customerId));
    const pendingCustomersYesterday = customers.filter(c => !customersWithEntriesYesterday.has(c.id));

    const farmerEntriesYesterday = farmerEntries.filter(e => e.date === yesterdayDateString);
    const farmersWithEntriesYesterday = new Set(farmerEntriesYesterday.map(e => e.farmerId));
    const pendingFarmersYesterday = farmers.filter(f => !farmersWithEntriesYesterday.has(f.id));
    
    const areYesterdayEntriesComplete = (customers.length > 0 || farmers.length > 0) && pendingCustomersYesterday.length === 0 && pendingFarmersYesterday.length === 0;

    const allPending = [
        ...pendingCustomersToday.map(c => ({...c, type: 'customer' as const})),
        ...pendingFarmersToday.map(f => ({...f, type: 'farmer' as const}))
    ];

    return {
      anyEntryToday,
      areTodayEntriesComplete,
      areYesterdayEntriesComplete,
      pendingEntities: allPending,
    };
  }, [customers, entries, farmers, farmerEntries]);

  if (areTodayEntriesComplete) {
    return <DailySummary date={new Date()} />;
  }

  if (!anyEntryToday && areYesterdayEntriesComplete) {
    return <DailySummary date={subDays(new Date(), 1)} title={t('yesterdaysSummary')} />;
  }

  if (!inAppRemindersEnabled) {
    return null;
  }

  const showReminders = anyEntryToday && pendingEntities.length > 0;

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold mb-2 px-1">{t('pendingEntries')}</h2>
      <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
        <CarouselContent className="-ml-2">
          {showReminders ? (
            pendingEntities.map((entity) => (
              <CarouselItem key={entity.id} className="pl-2 basis-4/5 sm:basis-1/2 md:basis-1/3 lg:basis-1/4">
                <div className="h-full">
                  {entity.type === 'customer' ? <ReminderCard customer={entity} /> : <FarmerReminderCard farmer={entity} />}
                </div>
              </CarouselItem>
            ))
          ) : (
            <CarouselItem className="pl-2 basis-full">
              <Card className="flex items-center justify-center h-40 border-dashed">
                <CardContent className="p-6 text-center">
                  {!anyEntryToday ? (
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

function DashboardSkeleton() {
  return (
    <div className="container mx-auto p-6 animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-10 rounded-md" />
      </div>
      <div className="mb-6">
        <Skeleton className="h-6 w-40 mb-2" />
        <div className="w-full">
          <div className="p-1">
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </div>
      <div className="grid gap-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
      <Card className="mt-6">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1" className="border-none">
            <AccordionTrigger className="p-6 hover:no-underline">
              <Skeleton className="h-8 w-48" />
            </AccordionTrigger>
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  )
}

export default function Home() {
  const { t, isDataLoaded } = useAppContext();

  if (!isDataLoaded) {
    return <DashboardSkeleton />;
  }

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

      <DailyStatus />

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

        <Link href="/products" className="block">
          <Card className="hover:bg-muted/50 transition-colors p-4">
            <div className="flex items-center gap-4">
                <Package className="h-10 w-10 text-primary" />
                <div>
                    <h2 className="text-xl font-bold">{t('products')}</h2>
                    <p className="text-muted-foreground text-sm">{t('addTodaysProducts')}</p>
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
      </div>

      <Card className="mt-6">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1" className="border-none">
            <AccordionTrigger className="p-6 hover:no-underline">
              <h2 className="text-2xl font-semibold">{t('monthlyReport')}</h2>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <MonthlyReport />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Card>
    </div>
  );
}
