
"use client";

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, CheckCircle, Home, Wallet, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Customer, Farmer } from '@/lib/types';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FarmerPaymentDialog } from '@/components/FarmerPaymentDialog';
import { LeftoverSaleDialog } from '@/components/LeftoverSaleDialog';
import { Skeleton } from '@/components/ui/skeleton';

function CustomerEntryCard({ customer, date }: { customer: Customer, date: Date }) {
    const { getEntry, addOrUpdateEntry, t } = useAppContext();
    const { toast } = useToast();
    const dateString = format(date, 'yyyy-MM-dd');

    const [cowQuantity, setCowQuantity] = useState(0);
    const [buffaloQuantity, setBuffaloQuantity] = useState(0);
    
    const existingEntry = getEntry(customer.id, dateString);

    useEffect(() => {
        const entry = getEntry(customer.id, dateString);
        const milkTypes = customer.milkTypes || [];
        if (entry) {
            setCowQuantity(milkTypes.includes('cow') ? (entry.cowQuantity ?? 0) : 0);
            setBuffaloQuantity(milkTypes.includes('buffalo') ? (entry.buffaloQuantity ?? 0) : 0);
        } else {
            setCowQuantity(milkTypes.includes('cow') ? (customer.defaultCowQuantity ?? 0) : 0);
            setBuffaloQuantity(milkTypes.includes('buffalo') ? (customer.defaultBuffaloQuantity ?? 0) : 0);
        }
    }, [dateString, customer.id, customer.defaultCowQuantity, customer.defaultBuffaloQuantity, getEntry, customer.milkTypes]);

    const handleSave = () => {
        addOrUpdateEntry({
            customerId: customer.id,
            date: dateString,
            cowQuantity,
            cowRate: customer.cowRate || 0,
            buffaloQuantity,
            buffaloRate: customer.buffaloRate || 0,
        });
        toast({
            title: existingEntry ? t('update') : t('save'),
            description: `Entry for ${customer.name} saved.`,
        });
    };

    const total = (cowQuantity * (customer.cowRate || 0)) + (buffaloQuantity * (customer.buffaloRate || 0));
    
    const isZero = cowQuantity === 0 && buffaloQuantity === 0;

    const handleZeroCheck = (checked: boolean | 'indeterminate') => {
        const milkTypes = customer.milkTypes || [];
        if (checked) {
            setCowQuantity(0);
            setBuffaloQuantity(0);
        } else {
            const entry = getEntry(customer.id, dateString);
            if (entry) {
                setCowQuantity(milkTypes.includes('cow') ? (entry.cowQuantity ?? 0) : 0);
                setBuffaloQuantity(milkTypes.includes('buffalo') ? (entry.buffaloQuantity ?? 0) : 0);
            } else {
                setCowQuantity(milkTypes.includes('cow') ? (customer.defaultCowQuantity ?? 0) : 0);
                setBuffaloQuantity(milkTypes.includes('buffalo') ? (customer.defaultBuffaloQuantity ?? 0) : 0);
            }
        }
    }

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between p-4">
                <CardTitle className="text-xl">{customer.name}</CardTitle>
                {existingEntry && <CheckCircle className="h-6 w-6 text-green-500" />}
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
                <div className='h-10 flex items-center'>
                {(customer.milkTypes || []).includes('cow') && (
                    <div className="flex items-center justify-between gap-2 w-full">
                        <Label htmlFor={`cow-qty-${customer.id}`} className="text-base font-medium">{t('cowMilk')}</Label>
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-sm">₹{customer.cowRate}/L</span>
                            <Input 
                                id={`cow-qty-${customer.id}`}
                                type="number" 
                                value={cowQuantity} 
                                onChange={(e) => setCowQuantity(parseFloat(e.target.value) || 0)} 
                                className="h-12 w-24 text-lg text-center"
                                placeholder='L'
                                disabled={isZero}
                            />
                        </div>
                    </div>
                )}
                </div>
                <div className='h-10 flex items-center'>
                {(customer.milkTypes || []).includes('buffalo') && (
                     <div className="flex items-center justify-between gap-2 w-full">
                        <Label htmlFor={`buffalo-qty-${customer.id}`} className="text-base font-medium">{t('buffaloMilk')}</Label>
                        <div className="flex items-center gap-2">
                             <span className="text-muted-foreground text-sm">₹{customer.buffaloRate}/L</span>
                             <Input 
                                id={`buffalo-qty-${customer.id}`}
                                type="number" 
                                value={buffaloQuantity} 
                                onChange={(e) => setBuffaloQuantity(parseFloat(e.target.value) || 0)} 
                                className="h-12 w-24 text-lg text-center"
                                placeholder='L'
                                disabled={isZero}
                            />
                        </div>
                    </div>
                )}
                </div>
                 <div className="flex items-center space-x-2 pt-2">
                    <Checkbox id={`zero-check-${customer.id}`} checked={isZero} onCheckedChange={handleZeroCheck} />
                    <Label htmlFor={`zero-check-${customer.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {t('noMilk')}
                    </Label>
                </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-4 flex items-center justify-between">
                 <div>
                    <span className="text-sm text-muted-foreground">{t('amount')}: </span>
                    <span className="font-bold text-xl">₹{total.toFixed(2)}</span>
                </div>
                <Button onClick={handleSave} size="default" variant={existingEntry ? 'secondary' : 'default'}>
                    {existingEntry ? t('update') : t('save')}
                </Button>
            </CardFooter>
        </Card>
    )
}

function FarmerPurchaseCard({ farmer, date }: { farmer: Farmer, date: Date }) {
    const { getFarmerEntry, addOrUpdateFarmerEntry, t } = useAppContext();
    const { toast } = useToast();
    const dateString = format(date, 'yyyy-MM-dd');

    const [cowQuantity, setCowQuantity] = useState(0);
    const [buffaloQuantity, setBuffaloQuantity] = useState(0);
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    
    const existingEntry = getFarmerEntry(farmer.id, dateString);

    useEffect(() => {
        const entry = getFarmerEntry(farmer.id, dateString);
        const milkTypes = farmer.milkTypes || [];
        if (entry) {
            setCowQuantity(milkTypes.includes('cow') ? (entry.cowQuantity ?? 0) : 0);
            setBuffaloQuantity(milkTypes.includes('buffalo') ? (entry.buffaloQuantity ?? 0) : 0);
        } else {
            setCowQuantity(milkTypes.includes('cow') ? (farmer.defaultCowQuantity ?? 0) : 0);
            setBuffaloQuantity(milkTypes.includes('buffalo') ? (farmer.defaultBuffaloQuantity ?? 0) : 0);
        }
    }, [dateString, farmer.id, getFarmerEntry, farmer.milkTypes, farmer.defaultCowQuantity, farmer.defaultBuffaloQuantity]);

    const handleSave = () => {
        addOrUpdateFarmerEntry({
            farmerId: farmer.id,
            date: dateString,
            cowQuantity,
            cowRate: farmer.cowRate || 0,
            buffaloQuantity,
            buffaloRate: farmer.buffaloRate || 0,
        });
        toast({
            title: existingEntry ? t('update') : t('save'),
            description: `Purchase entry for ${farmer.name} saved.`,
        });
    };

    const total = (cowQuantity * (farmer.cowRate || 0)) + (buffaloQuantity * (farmer.buffaloRate || 0));
    
    const isZero = cowQuantity === 0 && buffaloQuantity === 0;

    const handleZeroCheck = (checked: boolean | 'indeterminate') => {
        const milkTypes = farmer.milkTypes || [];
        if (checked) {
            setCowQuantity(0);
            setBuffaloQuantity(0);
        } else {
           const entry = getFarmerEntry(farmer.id, dateString);
            if (entry) {
                setCowQuantity(milkTypes.includes('cow') ? (entry.cowQuantity ?? 0) : 0);
                setBuffaloQuantity(milkTypes.includes('buffalo') ? (entry.buffaloQuantity ?? 0) : 0);
            } else {
                setCowQuantity(milkTypes.includes('cow') ? (farmer.defaultCowQuantity ?? 0) : 0);
                setBuffaloQuantity(milkTypes.includes('buffalo') ? (farmer.defaultBuffaloQuantity ?? 0) : 0);
            }
        }
    }

    return (
        <>
            <Card>
                <CardHeader className="flex-row items-center justify-between p-4">
                    <CardTitle className="text-xl">{farmer.name}</CardTitle>
                    {existingEntry && <CheckCircle className="h-6 w-6 text-green-500" />}
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-3">
                    <div className="h-10 flex items-center">
                    {(farmer.milkTypes || []).includes('cow') && (
                        <div className="flex items-center justify-between gap-2 w-full">
                            <Label htmlFor={`cow-qty-${farmer.id}`} className="text-base font-medium">{t('cowMilk')}</Label>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground text-sm">₹{farmer.cowRate}/L</span>
                                <Input 
                                    id={`cow-qty-${farmer.id}`}
                                    type="number" 
                                    value={cowQuantity} 
                                    onChange={(e) => setCowQuantity(parseFloat(e.target.value) || 0)} 
                                    className="h-12 w-24 text-lg text-center"
                                    placeholder='L'
                                    disabled={isZero}
                                />
                            </div>
                        </div>
                    )}
                    </div>
                    <div className="h-10 flex items-center">
                    {(farmer.milkTypes || []).includes('buffalo') && (
                        <div className="flex items-center justify-between gap-2 w-full">
                            <Label htmlFor={`buffalo-qty-${farmer.id}`} className="text-base font-medium">{t('buffaloMilk')}</Label>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground text-sm">₹{farmer.buffaloRate}/L</span>
                                <Input 
                                    id={`buffalo-qty-${farmer.id}`}
                                    type="number" 
                                    value={buffaloQuantity} 
                                    onChange={(e) => setBuffaloQuantity(parseFloat(e.target.value) || 0)} 
                                    className="h-12 w-24 text-lg text-center"
                                    placeholder='L'
                                    disabled={isZero}
                                />
                            </div>
                        </div>
                    )}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center space-x-2">
                        <Checkbox id={`zero-check-${farmer.id}`} checked={isZero} onCheckedChange={handleZeroCheck} />
                        <Label htmlFor={`zero-check-${farmer.id}`} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {t('noMilk')}
                        </Label>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setPaymentDialogOpen(true)}>
                            <Wallet className="h-8 w-8 text-green-600" />
                            <span className="sr-only">{t('addPayment')}</span>
                        </Button>
                    </div>
                </CardContent>
                <CardFooter className="bg-muted/50 p-4 flex items-center justify-between">
                    <div>
                        <span className="text-sm text-muted-foreground">{t('amount')}: </span>
                        <span className="font-bold text-xl">₹{total.toFixed(2)}</span>
                    </div>
                    <Button onClick={handleSave} size="default" variant={existingEntry ? 'secondary' : 'default'}>
                        {existingEntry ? t('update') : t('save')}
                    </Button>
                </CardFooter>
            </Card>
            <FarmerPaymentDialog
                open={paymentDialogOpen}
                onOpenChange={setPaymentDialogOpen}
                payment={null}
                farmerId={farmer.id}
                date={date}
            />
        </>
    )
}

function DailyEntryContent() {
    const { customers, farmers, t, isDataLoaded } = useAppContext();
    const searchParams = useSearchParams();
    const dateParam = searchParams.get('date');
    const [date, setDate] = useState(dateParam ? new Date(dateParam) : new Date());
    const [calendarOpen, setCalendarOpen] = useState(false);
    const [leftoverDialogOpen, setLeftoverDialogOpen] = useState(false);

    const handleDateSelect = (d: Date | undefined) => {
        if (d) {
            setDate(d);
            setCalendarOpen(false);
        }
    }

    if (!isDataLoaded) {
      return (
        <div className="container mx-auto p-4 sm:p-6 animate-pulse">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
            <div>
              <Skeleton className="h-5 w-24 mb-1" />
              <Skeleton className="h-9 w-40" />
            </div>
            <div className='flex gap-2 items-center'>
              <Skeleton className="h-12 w-[240px] rounded-md" />
              <Skeleton className="h-12 w-12 rounded-md" />
            </div>
          </div>
          <Tabs defaultValue="customers" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
            </TabsList>
            <TabsContent value="customers" className="mt-4">
              <Card>
                <CardHeader>
                  <Skeleton className="h-8 w-64" />
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-lg" />)}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )
    }

    return (
        <div className="container mx-auto p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
                <div>
                    <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-1 mb-1">
                        <Home className="w-4 h-4"/> {t('backToHome')}
                    </Link>
                    <h1 className="text-3xl font-bold">{t('dailyEntry')}</h1>
                </div>
                <div className='flex gap-2 items-center'>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className="w-full sm:w-[240px] justify-start text-left font-normal h-12 text-base"
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {format(date, "PPP")}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={handleDateSelect}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                    <Button variant="outline" size="icon" className="h-12 w-12" onClick={() => setLeftoverDialogOpen(true)}>
                        <Zap className="h-6 w-6" />
                        <span className="sr-only">{t('addLeftoverSale')}</span>
                    </Button>
                </div>
            </div>
            
            <Tabs defaultValue="customers" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="customers">{t('customers')}</TabsTrigger>
                    <TabsTrigger value="farmers">{t('farmers')}</TabsTrigger>
                </TabsList>
                <TabsContent value="customers" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>{t('customerSaleEntry')}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                            {customers.length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {customers.map(customer => (
                                        <CustomerEntryCard key={`${customer.id}-${format(date, 'yyyy-MM-dd')}`} customer={customer} date={date} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <p className="text-muted-foreground mb-4">{t('noCustomers')}</p>
                                    <Link href="/customers">
                                    <Button size="lg">{t('addCustomer')}</Button>
                                    </Link>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="farmers" className="mt-4">
                     <Card>
                        <CardHeader>
                            <CardTitle>{t('farmerPurchaseEntry')}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4">
                            {farmers.length > 0 ? (
                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {farmers.map(farmer => (
                                        <FarmerPurchaseCard key={`${farmer.id}-${format(date, 'yyyy-MM-dd')}`} farmer={farmer} date={date} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <p className="text-muted-foreground mb-4">{t('noFarmers')}</p>
                                    <Link href="/farmers">
                                    <Button size="lg">{t('addFarmer')}</Button>
                                    </Link>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            <LeftoverSaleDialog open={leftoverDialogOpen} onOpenChange={setLeftoverDialogOpen} date={date} />
        </div>
    )
}

export default function DailyEntryPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DailyEntryContent />
        </Suspense>
    )
}
