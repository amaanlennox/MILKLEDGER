"use client";

import { useState, useEffect, Suspense } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, CheckCircle, Home } from 'lucide-react';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Customer } from '@/lib/types';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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
            setCowQuantity(entry.cowQuantity ?? 0);
            setBuffaloQuantity(entry.buffaloQuantity ?? 0);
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
                setCowQuantity(entry.cowQuantity ?? 0);
                setBuffaloQuantity(entry.buffaloQuantity ?? 0);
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
                {(customer.milkTypes || []).includes('cow') && (
                    <div className="flex items-center justify-between gap-2">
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
                {(customer.milkTypes || []).includes('buffalo') && (
                     <div className="flex items-center justify-between gap-2">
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

function DailyEntryContent() {
    const { customers, t } = useAppContext();
    const searchParams = useSearchParams();
    const dateParam = searchParams.get('date');
    const [date, setDate] = useState(dateParam ? new Date(dateParam) : new Date());
    const [calendarOpen, setCalendarOpen] = useState(false);

    const handleDateSelect = (d: Date | undefined) => {
        if (d) {
            setDate(d);
            setCalendarOpen(false);
        }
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
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className="w-full sm:w-[280px] justify-start text-left font-normal h-12 text-base"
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
            </div>

            {customers.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {customers.map(customer => (
                        <CustomerEntryCard key={`${customer.id}-${format(date, 'yyyy-MM-dd')}`} customer={customer} date={date} />
                    ))}
                </div>
            ) : (
                 <Card className="text-center py-16">
                    <CardHeader>
                        <CardTitle className="text-3xl">{t('noCustomers')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Link href="/customers">
                        <Button size="lg">{t('addCustomer')}</Button>
                        </Link>
                    </CardContent>
                </Card>
            )}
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
