"use client";

import { useMemo } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import { ShoppingCart, ArrowUp, IndianRupee, TrendingUp, Package, ArrowDown, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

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

        return { milkPurchased, milkSold, revenue, purchaseCost, profit, productSaleAmount, leftoverSaleAmount };
    }, [dateString, entries, farmerEntries, productEntries, leftoverSales]);

    const summaryItems = [
        { 
            title: t('milkPurchased'), 
            value: `${summary.milkPurchased.toFixed(2)} L`, 
            icon: ShoppingCart,
            color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300' 
        },
        { 
            title: t('milkSold'), 
            value: `${summary.milkSold.toFixed(2)} L`, 
            icon: ArrowUp,
            color: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300'
        },
        { 
            title: t('productsSold'), 
            value: `₹${summary.productSaleAmount.toFixed(2)}`, 
            icon: Package,
            color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300'
        },
        { 
            title: t('leftoverSold'), 
            value: `₹${summary.leftoverSaleAmount.toFixed(2)}`, 
            icon: Zap,
            color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
        },
        { 
            title: t('todaysRevenue'), 
            value: `₹${summary.revenue.toFixed(2)}`, 
            icon: IndianRupee,
            color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
        },
        { 
            title: t('purchaseCost'), 
            value: `₹${summary.purchaseCost.toFixed(2)}`, 
            icon: ArrowDown,
            color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
        },
        { 
            title: t('todaysProfit'), 
            value: `₹${summary.profit.toFixed(2)}`, 
            icon: TrendingUp,
            color: summary.profit >= 0 
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-300' 
                : 'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-300'
        },
    ];

    return (
        <div className="mb-6">
            <h2 className="text-lg font-semibold mb-2 px-1">{title || t('dailySummary')}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {summaryItems.map((item, index) => (
                    <Card key={index} className={cn("border-none", item.color)}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                            <item.icon className="h-5 w-5 opacity-80" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{item.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
