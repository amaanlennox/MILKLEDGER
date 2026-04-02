"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, getMonth, getYear, setMonth, setYear } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SummaryPage() {
    const params = useParams();
    const id = params.id as string;
    const { getCustomerById, entries, t } = useAppContext();

    const customer = getCustomerById(id);
    
    const [selectedDate, setSelectedDate] = useState(new Date());

    const { monthlyEntries, totals } = useMemo(() => {
        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);

        const filteredEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.customerId === id && getYear(entryDate) === year && getMonth(entryDate) === month;
        });

        const sortedEntries = filteredEntries.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        const totals = sortedEntries.reduce((acc, entry) => {
            const cowQty = entry.cowQuantity || 0;
            const buffaloQty = entry.buffaloQuantity || 0;
            
            acc.cowQuantity += cowQty;
            acc.buffaloQuantity += buffaloQty;
            acc.cowTotalAmount += cowQty * (entry.cowRate || 0);
            acc.buffaloTotalAmount += buffaloQty * (entry.buffaloRate || 0);
            acc.totalAmount += entry.total || 0;
            return acc;
        }, { cowQuantity: 0, buffaloQuantity: 0, totalAmount: 0, cowTotalAmount: 0, buffaloTotalAmount: 0 });

        return { monthlyEntries: sortedEntries, totals };
    }, [entries, id, selectedDate]);
    
    const [currentMonthName, setCurrentMonthName] = useState('');
    useEffect(() => {
        setCurrentMonthName(format(selectedDate, 'LLLL yyyy'));
    }, [selectedDate, t]);

    const handleMonthChange = (direction: 'prev' | 'next') => {
        const newDate = new Date(selectedDate);
        newDate.setMonth(newDate.getMonth() + (direction === 'prev' ? -1 : 1));
        setSelectedDate(newDate);
    }
    
    const handleYearSelect = (year: string) => {
        setSelectedDate(setYear(selectedDate, parseInt(year)));
    }

    const handleMonthSelect = (month: string) => {
        setSelectedDate(setMonth(selectedDate, parseInt(month)));
    }
    
    const years = useMemo(() => Array.from(new Set(entries.map(e => getYear(new Date(e.date))))).sort((a, b) => b - a), [entries]);
    const months = useMemo(() => Array.from({length: 12}, (_, i) => ({value: i, name: format(new Date(2000, i), 'LLLL')})), []);

    if (!customer) {
        return (
          <div className="container mx-auto p-8 text-center">
            <p>{t('customers')} not found.</p>
            <Link href="/" className="mt-4 inline-block">
              <Button>{t('backToHome')}</Button>
            </Link>
          </div>
        );
    }


    return (
        <div className="container mx-auto p-4 md:p-8">
            <Link href="/summary" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <ChevronLeft className="w-4 h-4"/> {t('backToSummary')}
            </Link>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">{t('monthlySummary')}</h1>
                    <p className="text-xl text-muted-foreground">{customer.name}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Select value={getMonth(selectedDate).toString()} onValueChange={handleMonthSelect}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder={t('month')} />
                        </SelectTrigger>
                        <SelectContent>
                            {months.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={getYear(selectedDate).toString()} onValueChange={handleYearSelect}>
                        <SelectTrigger className="w-[100px]">
                            <SelectValue placeholder={t('year')} />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="space-y-4">
                        {(customer.milkTypes || []).includes('cow') && (
                            <div className="rounded-lg bg-secondary p-4 space-y-2">
                                <div className="flex justify-between items-baseline">
                                    <p className="text-lg font-semibold">{t('cowMilk')}</p>
                                    <p className="text-sm text-muted-foreground">{t('totalCowMilk')}: <span className="font-bold text-foreground">{totals.cowQuantity.toFixed(2)} L</span></p>
                                </div>
                                <div className="flex justify-between items-baseline">
                                    <p className="text-muted-foreground">{t('cowPrice')}</p>
                                    <p className="text-2xl font-bold">₹{totals.cowTotalAmount.toFixed(2)}</p>
                                </div>
                            </div>
                        )}
                        {(customer.milkTypes || []).includes('buffalo') && (
                            <div className="rounded-lg bg-secondary p-4 space-y-2">
                                <div className="flex justify-between items-baseline">
                                    <p className="text-lg font-semibold">{t('buffaloMilk')}</p>
                                    <p className="text-sm text-muted-foreground">{t('totalBuffaloMilk')}: <span className="font-bold text-foreground">{totals.buffaloQuantity.toFixed(2)} L</span></p>
                                </div>
                                <div className="flex justify-between items-baseline">
                                    <p className="text-muted-foreground">{t('buffaloPrice')}</p>
                                    <p className="text-2xl font-bold">₹{totals.buffaloTotalAmount.toFixed(2)}</p>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between items-center rounded-lg bg-primary/10 p-4 mt-4">
                            <p className="text-xl font-bold">{t('totalAmount')}</p>
                            <p className="text-3xl font-bold">₹{totals.totalAmount.toFixed(2)}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('date')}</TableHead>
                                {(customer.milkTypes || []).includes('cow') && <TableHead className="text-right">{t('cowMilk')} (L)</TableHead>}
                                {(customer.milkTypes || []).includes('buffalo') && <TableHead className="text-right">{t('buffaloMilk')} (L)</TableHead>}
                                <TableHead className="text-right">{t('amount')}</TableHead>
                                <TableHead className="text-right">{t('actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {monthlyEntries.length > 0 ? (
                                monthlyEntries.map(entry => (
                                <TableRow key={entry.id}>
                                    <TableCell>{format(new Date(entry.date), 'dd/MM/yyyy')}</TableCell>
                                    {(customer.milkTypes || []).includes('cow') && <TableCell className="text-right">{(entry.cowQuantity || 0).toFixed(2)}</TableCell>}
                                    {(customer.milkTypes || []).includes('buffalo') && <TableCell className="text-right">{(entry.buffaloQuantity || 0).toFixed(2)}</TableCell>}
                                    <TableCell className="text-right font-medium">₹{(entry.total || 0).toFixed(2)}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/daily-entry?date=${entry.date}`}>
                                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">{t('noEntries')}</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow className="bg-secondary/50">
                                <TableCell colSpan={(customer.milkTypes || []).length + 1} className="text-right font-bold text-lg">{t('totalAmount')}</TableCell>
                                <TableCell className="text-right font-bold text-lg">₹{totals.totalAmount.toFixed(2)}</TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
