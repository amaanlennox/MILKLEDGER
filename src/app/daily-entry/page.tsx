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
        if (entry) {
            setCowQuantity(entry.cowQuantity ?? 0);
            setBuffaloQuantity(entry.buffaloQuantity ?? 0);
        } else {
            setCowQuantity(customer.defaultCowQuantity ?? 0);
            setBuffaloQuantity(customer.defaultBuffaloQuantity ?? 0);
        }
    }, [dateString, customer.id, customer.defaultCowQuantity, customer.defaultBuffaloQuantity, getEntry]);

    const handleSave = () => {
        addOrUpdateEntry({
            customerId: customer.id,
            date: dateString,
            cowQuantity,
            cowRate: customer.cowRate,
            buffaloQuantity,
            buffaloRate: customer.buffaloRate,
        });
        toast({
            title: existingEntry ? t('update') : t('save'),
            description: `Entry for ${customer.name} saved.`,
        });
    };

    const total = (cowQuantity * (customer.cowRate || 0)) + (buffaloQuantity * (customer.buffaloRate || 0));
    
    const isZero = cowQuantity === 0 && buffaloQuantity === 0;

    const handleZeroCheck = (checked: boolean | 'indeterminate') => {
        if (checked) {
            setCowQuantity(0);
            setBuffaloQuantity(0);
        } else {
            setCowQuantity(customer.defaultCowQuantity ?? 0);
            setBuffaloQuantity(customer.defaultBuffaloQuantity ?? 0);
        }
    }

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="text-2xl">{customer.name}</CardTitle>
                {existingEntry && <CheckCircle className="h-8 w-8 text-green-500" />}
            </CardHeader>
            <CardContent className="space-y-6">
                {(customer.milkTypes || []).includes('cow') && (
                    <div className="space-y-2">
                        <label className="text-base font-medium">{t('cowMilk')}</label>
                        <div className="flex items-center gap-2">
                            <Input 
                                type="number" 
                                value={cowQuantity} 
                                onChange={(e) => setCowQuantity(parseFloat(e.target.value) || 0)} 
                                className="h-16 text-xl"
                                placeholder='Litre'
                                disabled={isZero}
                            />
                            <span className="text-muted-foreground text-base">x ₹{customer.cowRate}/L</span>
                        </div>
                    </div>
                )}
                {(customer.milkTypes || []).includes('buffalo') && (
                     <div className="space-y-2">
                        <label className="text-base font-medium">{t('buffaloMilk')}</label>
                        <div className="flex items-center gap-2">
                            <Input 
                                type="number" 
                                value={buffaloQuantity} 
                                onChange={(e) => setBuffaloQuantity(parseFloat(e.target.value) || 0)} 
                                className="h-16 text-xl"
                                placeholder='Litre'
                                disabled={isZero}
                            />
                            <span className="text-muted-foreground text-base">x ₹{customer.buffaloRate}/L</span>
                        </div>
                    </div>
                )}
                 <div className="flex items-center space-x-3 pt-2">
                    <Checkbox id={`zero-check-${customer.id}`} checked={isZero} onCheckedChange={handleZeroCheck} className="h-5 w-5"/>
                    <Label htmlFor={`zero-check-${customer.id}`} className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {t('noMilk')}
                    </Label>
                </div>
            </CardContent>
            <CardFooter className="flex-col items-stretch space-y-4">
                 <div className="text-center p-6 bg-secondary rounded-lg">
                    <p className="text-base text-muted-foreground">{t('amount')}</p>
                    <p className="text-4xl font-bold">₹{total.toFixed(2)}</p>
                </div>
                <Button onClick={handleSave} size="lg" className="h-16 text-xl">{existingEntry ? t('update') : t('save')}</Button>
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

    return (
        <div className="container mx-auto p-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
                <div>
                    <Link href="/" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                        <Home className="w-5 h-5"/> {t('backToHome')}
                    </Link>
                    <h1 className="text-4xl font-bold">{t('dailyEntry')}</h1>
                </div>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className="w-full sm:w-[320px] justify-start text-left font-normal h-14 text-xl"
                        >
                            <CalendarIcon className="mr-3 h-5 w-5" />
                            {format(date, "PPP")}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={(d) => {
                                setDate(d || new Date());
                                setCalendarOpen(false);
                            }}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>
            </div>

            {customers.length > 0 ? (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {customers.map(customer => (
                        <CustomerEntryCard key={customer.id} customer={customer} date={date} />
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
