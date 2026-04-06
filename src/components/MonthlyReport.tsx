"use client";

import { useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, getMonth, getYear, startOfMonth, endOfMonth, eachDayOfInterval, subMonths, addMonths } from "date-fns";
import { ArrowLeft, ArrowRight, TrendingUp, TrendingDown, Crown, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function MonthlyReport() {
    const { customers, entries, farmers, farmerEntries, farmerPayments, productEntries, leftoverSales, t } = useAppContext();
    const [selectedDate, setSelectedDate] = useState(new Date());

    const report = useMemo(() => {
        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);

        // Filter data for the selected month
        const monthlyMilkEntries = entries.filter(e => getYear(new Date(e.date)) === year && getMonth(new Date(e.date)) === month);
        const monthlyFarmerEntries = farmerEntries.filter(e => getYear(new Date(e.date)) === year && getMonth(new Date(e.date)) === month);
        const monthlyProductEntries = productEntries.filter(e => getYear(new Date(e.date)) === year && getMonth(new Date(e.date)) === month);
        const monthlyLeftoverSales = leftoverSales.filter(e => getYear(new Date(e.date)) === year && getMonth(new Date(e.date)) === month);
        const monthlyFarmerPayments = farmerPayments.filter(p => getYear(new Date(p.date)) === year && getMonth(new Date(p.date)) === month);

        // 1. Milk Summary
        const totalMilkPurchased = monthlyFarmerEntries.reduce((sum, e) => sum + (e.cowQuantity || 0) + (e.buffaloQuantity || 0), 0);
        const totalMilkSold = monthlyMilkEntries.reduce((sum, e) => sum + (e.cowQuantity || 0) + (e.buffaloQuantity || 0), 0);
        const totalLeftoverSold = monthlyLeftoverSales.reduce((sum, s) => sum + s.quantity, 0);
        const remainingMilk = totalMilkPurchased - totalMilkSold - totalLeftoverSold;

        // 2. Revenue Summary
        const milkRevenue = monthlyMilkEntries.reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
        const productsRevenue = monthlyProductEntries.reduce((sum, e) => sum + e.price, 0);
        const leftoverRevenue = monthlyLeftoverSales.reduce((sum, s) => sum + s.total, 0);
        const totalRevenue = milkRevenue + productsRevenue + leftoverRevenue;

        // 3. Expense Summary
        const milkPurchaseCost = monthlyFarmerEntries.reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
        const farmerAdvancePayments = monthlyFarmerPayments.reduce((sum, p) => sum + p.amount, 0);
        const totalExpense = milkPurchaseCost + farmerAdvancePayments;

        // 4. Profit
        const netProfit = totalRevenue - totalExpense;

        // 5. Product Summary
        const paneerQty = monthlyProductEntries.filter(e => e.productType === 'paneer').reduce((sum, e) => sum + e.quantity, 0);
        const paneerAmount = monthlyProductEntries.filter(e => e.productType === 'paneer').reduce((sum, e) => sum + e.price, 0);
        const gheeQty = monthlyProductEntries.filter(e => e.productType === 'ghee').reduce((sum, e) => sum + e.quantity, 0);
        const gheeAmount = monthlyProductEntries.filter(e => e.productType === 'ghee').reduce((sum, e) => sum + e.price, 0);

        // 6. Insights
        const customerSales = customers.map(c => {
            const customerMilkSales = monthlyMilkEntries.filter(e => e.customerId === c.id).reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
            const customerProductSales = monthlyProductEntries.filter(e => e.customerId === c.id).reduce((sum, e) => sum + e.price, 0);
            return { name: c.name, total: customerMilkSales + customerProductSales };
        });
        const topCustomer = customerSales.length > 0 ? customerSales.reduce((prev, current) => (prev.total > current.total) ? prev : current) : { name: 'N/A', total: 0 };

        const farmerPurchases = farmers.map(f => {
            const farmerMilkPurchases = monthlyFarmerEntries.filter(e => e.farmerId === f.id).reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
            return { name: f.name, total: farmerMilkPurchases };
        });
        const topFarmer = farmerPurchases.length > 0 ? farmerPurchases.reduce((prev, current) => (prev.total > current.total) ? prev : current) : { name: 'N/A', total: 0 };

        const daysInMonth = eachDayOfInterval({ start: startOfMonth(selectedDate), end: endOfMonth(selectedDate) });
        const dailySales = daysInMonth.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const milk = entries.filter(e => e.date === dateStr).reduce((sum, e) => sum + (e.cowQuantity * e.cowRate) + (e.buffaloQuantity * e.buffaloRate), 0);
            const product = productEntries.filter(e => e.date === dateStr).reduce((sum, e) => sum + e.price, 0);
            const leftover = leftoverSales.filter(s => s.date === dateStr).reduce((sum, s) => sum + s.total, 0);
            return { date: day, total: milk + product + leftover };
        }).filter(d => d.total > 0);

        const highestSaleDay = dailySales.length > 0 ? dailySales.reduce((prev, current) => (prev.total > current.total) ? prev : current) : null;
        const lowestSaleDay = dailySales.length > 0 ? dailySales.reduce((prev, current) => (prev.total < current.total) ? prev : current) : null;

        return {
            totalMilkPurchased, totalMilkSold, remainingMilk,
            milkRevenue, productsRevenue, leftoverRevenue, totalRevenue,
            milkPurchaseCost, farmerAdvancePayments, totalExpense,
            netProfit,
            paneerQty, paneerAmount, gheeQty, gheeAmount,
            topCustomer, topFarmer, highestSaleDay, lowestSaleDay
        };
    }, [selectedDate, customers, entries, farmers, farmerEntries, farmerPayments, productEntries, leftoverSales]);

    const handlePrevMonth = () => setSelectedDate(subMonths(selectedDate, 1));
    const handleNextMonth = () => setSelectedDate(addMonths(selectedDate, 1));

    return (
        <Card className="mt-6">
            <CardHeader>
                <CardTitle className="text-2xl">{t('monthlyReport')}</CardTitle>
                <div className="flex items-center justify-between gap-4 mt-4">
                    <Button variant="outline" size="icon" onClick={handlePrevMonth}><ArrowLeft /></Button>
                    <h3 className="text-xl font-semibold text-center flex-grow">{format(selectedDate, 'LLLL yyyy')}</h3>
                    <Button variant="outline" size="icon" onClick={handleNextMonth} disabled={getMonth(selectedDate) === getMonth(new Date()) && getYear(selectedDate) === getYear(new Date())}><ArrowRight /></Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Profit */}
                <Card className={cn("text-white", report.netProfit >= 0 ? "bg-emerald-600" : "bg-rose-600")}>
                    <CardHeader className="p-4">
                        <CardDescription className="text-white/80">{t('netProfit')}</CardDescription>
                        <CardTitle className="text-4xl">₹{report.netProfit.toFixed(2)}</CardTitle>
                    </CardHeader>
                </Card>

                {/* Revenue vs Expense */}
                <div className="grid grid-cols-2 gap-4">
                    <Card className="border-green-300 bg-green-50/50">
                         <CardHeader className="p-4">
                            <CardDescription>{t('totalRevenue')}</CardDescription>
                            <CardTitle className="text-2xl text-green-700">₹{report.totalRevenue.toFixed(2)}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-red-300 bg-red-50/50">
                        <CardHeader className="p-4">
                            <CardDescription>{t('totalExpense')}</CardDescription>
                            <CardTitle className="text-2xl text-red-700">₹{report.totalExpense.toFixed(2)}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>
                
                {/* Milk Summary */}
                <Card>
                    <CardHeader><CardTitle>{t('milkSummary')}</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between"><span>{t('milkPurchased')}:</span> <span className="font-medium">{report.totalMilkPurchased.toFixed(2)} L</span></div>
                        <div className="flex justify-between"><span>{t('milkSold')}:</span> <span className="font-medium">{report.totalMilkSold.toFixed(2)} L</span></div>
                        <div className="flex justify-between"><span>{t('remainingMilk')}:</span> <span className="font-medium">{report.remainingMilk.toFixed(2)} L</span></div>
                    </CardContent>
                </Card>
                
                {/* Products */}
                <Card>
                    <CardHeader><CardTitle>{t('productsSummary')}</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between"><span>{t('paneer')}:</span> <span className="font-medium">{report.paneerQty.toFixed(2)} kg / ₹{report.paneerAmount.toFixed(2)}</span></div>
                        <div className="flex justify-between"><span>{t('ghee')}:</span> <span className="font-medium">{report.gheeQty.toFixed(2)} kg / ₹{report.gheeAmount.toFixed(2)}</span></div>
                    </CardContent>
                </Card>

                {/* Insights */}
                <Card>
                    <CardHeader><CardTitle>{t('insights')}</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                       <div className="flex items-center gap-3"><Crown className="text-amber-500" /> <span>{t('topCustomer')}: <strong>{report.topCustomer.name}</strong> (₹{report.topCustomer.total.toFixed(2)})</span></div>
                       <div className="flex items-center gap-3"><Star className="text-sky-500" /> <span>{t('topFarmer')}: <strong>{report.topFarmer.name}</strong> (₹{report.topFarmer.total.toFixed(2)})</span></div>
                       {report.highestSaleDay && <div className="flex items-center gap-3"><TrendingUp className="text-green-500" /> <span>{t('highestSaleDay')}: <strong>{format(report.highestSaleDay.date, 'do MMM')}</strong> (₹{report.highestSaleDay.total.toFixed(2)})</span></div>}
                       {report.lowestSaleDay && <div className="flex items-center gap-3"><TrendingDown className="text-red-500" /> <span>{t('lowestSaleDay')}: <strong>{format(report.lowestSaleDay.date, 'do MMM')}</strong> (₹{report.lowestSaleDay.total.toFixed(2)})</span></div>}
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}
