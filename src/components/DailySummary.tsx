"use client";

import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { ShoppingCart, ArrowUp, TrendingUp, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';

export function DailySummary({ date, title }: { date: Date, title?: string }) {
    const { entries, farmerEntries, productEntries, leftoverSales, t } = useAppContext();
    const dateString = format(date, 'yyyy-MM-dd');

    const summary = useMemo(() => {
        const customerEntriesForDate = entries.filter(e => e.date === dateString);
        const farmerEntriesForDate = farmerEntries.filter(e => e.date === dateString);
        const productEntriesForDate = productEntries.filter(e => e.date === dateString);
        const leftoverSaleEntriesForDate = leftoverSales.filter(e => e.date === dateString);

        const milkPurchased = farmerEntriesForDate.reduce((sum, e) => sum + (e.cowQuantity || 0) + (e.buffaloQuantity || 0), 0);
        const milkSold = customerEntriesForDate.reduce((sum, e) => sum + (e.cowQuantity || 0) + (e.buffaloQuantity || 0), 0);
        
        const milkSaleAmount = customerEntriesForDate.reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
        const productSaleAmount = productEntriesForDate.reduce((sum, e) => sum + e.price, 0);
        const leftoverSaleAmount = leftoverSaleEntriesForDate.reduce((sum, e) => sum + e.total, 0);
        
        const revenue = milkSaleAmount + productSaleAmount + leftoverSaleAmount;

        const purchaseCost = farmerEntriesForDate.reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
        const profit = revenue - purchaseCost;

        return { milkPurchased, milkSold, revenue, purchaseCost, profit, productSaleAmount, leftoverSaleAmount, milkSaleAmount };
    }, [dateString, entries, farmerEntries, productEntries, leftoverSales]);

    const summaryItems = [
        { 
            id: 'profit',
            title: t('todaysProfit'), 
            value1: `₹${summary.profit.toFixed(2)}`, 
            value2: null,
            icon: TrendingUp,
            color: summary.profit >= 0 
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-300' 
                : 'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-300'
        },
        { 
            id: 'sold',
            title: t('milkSold'), 
            value1: `${summary.milkSold.toFixed(2)} L`, 
            value2: `₹${summary.milkSaleAmount.toFixed(2)}`,
            icon: ArrowUp,
            color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
        },
        { 
            id: 'purchased',
            title: t('milkPurchased'), 
            value1: `${summary.milkPurchased.toFixed(2)} L`,
            value2: `₹${summary.purchaseCost.toFixed(2)}`,
            icon: ShoppingCart,
            color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' 
        },
        { 
            id: 'extra',
            title: t('productsAndExtra'), 
            value1: `Products: ₹${summary.productSaleAmount.toFixed(2)}`,
            value2: `Leftover: ₹${summary.leftoverSaleAmount.toFixed(2)}`,
            icon: Package,
            color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300'
        },
    ];

    return (
        <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2 px-1">{title || t('dailySummary')}</h2>
            <Carousel className="w-full" opts={{ align: "start" }}>
                <CarouselContent>
                    {summaryItems.map((item, index) => (
                        <CarouselItem key={index}>
                            <div className="p-1">
                                <Card className={cn("border-none", item.color)}>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                        <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                                        <item.icon className="h-5 w-5 opacity-80" />
                                    </CardHeader>
                                    <CardContent>
                                        {item.id === 'purchased' || item.id === 'sold' ? (
                                            <div className="flex items-baseline justify-between">
                                                <span className="text-2xl font-bold">{item.value1}</span>
                                                {item.value2 && <span className="text-xl font-bold opacity-90">{item.value2}</span>}
                                            </div>
                                        ) : item.id === 'extra' ? (
                                            <div className='space-y-1'>
                                                {summary.productSaleAmount > 0 && <div className="text-lg font-bold">{item.value1}</div>}
                                                {summary.leftoverSaleAmount > 0 && <div className="text-lg font-bold">{item.value2}</div>}
                                                {summary.productSaleAmount === 0 && summary.leftoverSaleAmount === 0 && <div className="text-lg font-bold">₹0.00</div>}
                                            </div>
                                        ) : (
                                            <div className="text-2xl font-bold">{item.value1}</div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </div>
    );
}
