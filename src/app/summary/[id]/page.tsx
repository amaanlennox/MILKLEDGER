"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SummaryPage() {
    const params = useParams();
    const id = params.id as string;
    const { getCustomerById, entries, t } = useAppContext();

    const customer = getCustomerById(id);
    
    const { monthlyEntries, totalMilk, totalAmount } = useMemo(() => {
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        const filteredEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.customerId === id && entryDate >= firstDay && entryDate <= lastDay;
        });

        const sortedEntries = filteredEntries.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        const totalMilk = sortedEntries.reduce((acc, entry) => acc + entry.quantity, 0);
        const totalAmount = sortedEntries.reduce((acc, entry) => acc + entry.total, 0);

        return { monthlyEntries: sortedEntries, totalMilk, totalAmount };
    }, [entries, id]);
    
    const [currentMonthName, setCurrentMonthName] = useState('');
    useEffect(() => {
        setCurrentMonthName(new Date().toLocaleString(t('language') === 'hi' ? 'hi-IN' : 'en-US', { month: 'long', year: 'numeric' }));
    }, [t]);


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
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <ChevronLeft className="w-4 h-4"/> {t('backToHome')}
            </Link>
            <h1 className="text-3xl font-bold mb-2">{t('monthlySummary')}</h1>
            <p className="text-xl text-muted-foreground mb-6">{customer.name} - {currentMonthName}</p>

            <Card>
                <CardHeader>
                    <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                            <p className="text-sm text-muted-foreground">{t('totalMilk')}</p>
                            <p className="text-3xl font-bold">{totalMilk.toFixed(2)} L</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">{t('totalAmount')}</p>
                            <p className="text-3xl font-bold">₹{totalAmount.toFixed(2)}</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('date')}</TableHead>
                                <TableHead className="text-right">{t('quantityInLitre')}</TableHead>
                                <TableHead className="text-right">{t('rate')}</TableHead>
                                <TableHead className="text-right">{t('amount')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {monthlyEntries.length > 0 ? (
                                monthlyEntries.map(entry => (
                                <TableRow key={entry.id}>
                                    <TableCell>{new Date(entry.date).toLocaleDateString(t('language') === 'hi' ? 'hi-IN' : 'en-US')}</TableCell>
                                    <TableCell className="text-right">{entry.quantity.toFixed(2)} L</TableCell>
                                    <TableCell className="text-right">₹{entry.rate.toFixed(2)}</TableCell>
                                    <TableCell className="text-right font-medium">₹{entry.total.toFixed(2)}</TableCell>
                                </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">{t('noEntries')}</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                        <TableFooter>
                            <TableRow className="bg-secondary/50">
                                <TableCell colSpan={3} className="text-right font-bold text-lg">{t('totalAmount')}</TableCell>
                                <TableCell className="text-right font-bold text-lg">₹{totalAmount.toFixed(2)}</TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
