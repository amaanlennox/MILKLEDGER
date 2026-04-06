
"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ChevronLeft, Edit, FileDown, Download, Share2, Eye, Package, Milk } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, getMonth, getYear, setMonth, setYear } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ProductType } from "@/lib/types";

export default function SummaryPage() {
    const params = useParams();
    const id = params.id as string;
    const { getCustomerById, entries, productEntries, t } = useAppContext();

    const customer = getCustomerById(id);
    
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
    const [pdfData, setPdfData] = useState<{ blob: Blob, filename: string } | null>(null);
    const [isShareSupported, setIsShareSupported] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined' && navigator.share && navigator.canShare) {
            const dummyFile = new File([""], "dummy.pdf", { type: "application/pdf" });
            try {
                if (navigator.canShare({ files: [dummyFile] })) {
                    setIsShareSupported(true);
                }
            } catch (e) {
                setIsShareSupported(false);
            }
        }
    }, []);

    const { monthlyTimeline, totals } = useMemo(() => {
        if (!customer) return { monthlyTimeline: [], totals: { cowQuantity: 0, buffaloQuantity: 0, milkTotalAmount: 0, cowTotalAmount: 0, buffaloTotalAmount: 0, productsTotalAmount: 0, grandTotal: 0, paneerQuantity: 0, paneerTotalAmount: 0, gheeQuantity: 0, gheeTotalAmount: 0 }};

        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);

        const filteredMilkEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.customerId === id && getYear(entryDate) === year && getMonth(entryDate) === month;
        });

        const filteredProductEntries = productEntries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.customerId === id && getYear(entryDate) === year && getMonth(entryDate) === month;
        });

        const milkTotals = filteredMilkEntries.reduce((acc, entry) => {
            const cowQty = (customer.milkTypes.includes('cow') ? entry.cowQuantity : 0) || 0;
            const buffaloQty = (customer.milkTypes.includes('buffalo') ? entry.buffaloQuantity : 0) || 0;
            
            acc.cowQuantity += cowQty;
            acc.buffaloQuantity += buffaloQty;
            acc.cowTotalAmount += cowQty * (entry.cowRate || 0);
            acc.buffaloTotalAmount += buffaloQty * (entry.buffaloRate || 0);
            return acc;
        }, { cowQuantity: 0, buffaloQuantity: 0, cowTotalAmount: 0, buffaloTotalAmount: 0 });
        
        const milkTotalAmount = milkTotals.cowTotalAmount + milkTotals.buffaloTotalAmount;

        const productTotals = filteredProductEntries.reduce((acc, entry) => {
            if (entry.productType === 'paneer') {
                acc.paneerQuantity += entry.quantity;
                acc.paneerTotalAmount += entry.price;
            } else if (entry.productType === 'ghee') {
                acc.gheeQuantity += entry.quantity;
                acc.gheeTotalAmount += entry.price;
            }
            return acc;
        }, { paneerQuantity: 0, paneerTotalAmount: 0, gheeQuantity: 0, gheeTotalAmount: 0 });

        const productsTotalAmount = productTotals.paneerTotalAmount + productTotals.gheeTotalAmount;
        const grandTotal = milkTotalAmount + productsTotalAmount;

        const timeline = [
            ...filteredMilkEntries.map(e => ({ type: 'milk' as const, data: e, date: e.date })),
            ...filteredProductEntries.map(e => ({ type: 'product' as const, data: e, date: e.date })),
        ].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());


        return { monthlyTimeline: timeline, totals: { ...milkTotals, milkTotalAmount, ...productTotals, productsTotalAmount, grandTotal } };
    }, [entries, productEntries, id, selectedDate, customer]);
    
    const years = useMemo(() => Array.from(new Set([...entries, ...productEntries].map(e => getYear(new Date(e.date))))).sort((a, b) => b - a), [entries, productEntries]);
    const months = useMemo(() => Array.from({length: 12}, (_, i) => ({value: i, name: format(new Date(2000, i), 'LLLL')})), []);

    const generatePdf = () => {
        if (!customer) return null;
    
        const doc = new jsPDF({ unit: 'mm', format: [80, 297] });
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 5;
        let cursorY = 10;
    
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(t('milkBill'), pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 1;
        doc.setDrawColor(255, 229, 153);
        doc.setLineWidth(0.5);
        const billTitleWidth = doc.getTextWidth(t('milkBill'));
        doc.line((pageWidth - billTitleWidth) / 2, cursorY, (pageWidth + billTitleWidth) / 2, cursorY);
        cursorY += 8;
    
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`${t('customerName')}: ${customer.name}`, margin, cursorY);
        cursorY += 5;
        doc.text(`${t('month')}: ${format(selectedDate, 'LLLL yyyy')}`, margin, cursorY);
        cursorY += 7;
    
        const milkEntriesForMonth = monthlyTimeline.filter(item => item.type === 'milk').map(item => item.data);
        if (milkEntriesForMonth.length > 0) {
            autoTable(doc, {
                head: [[t('date'), `${t('cow')} (L)`, `${t('buffalo')} (L)`]],
                body: milkEntriesForMonth.map(entry => [
                    format(new Date(entry.date), 'dd MMM'),
                    (entry.cowQuantity > 0) ? entry.cowQuantity.toFixed(2) : '-',
                    (entry.buffaloQuantity > 0) ? entry.buffaloQuantity.toFixed(2) : '-',
                ]),
                startY: cursorY,
                theme: 'grid',
                styles: { fontSize: 8, cellPadding: 1.5, overflow: 'linebreak' },
                headStyles: { fillColor: '#fafafa', textColor: '#000', fontStyle: 'bold', halign: 'center' },
                columnStyles: { 0: { halign: 'left' }, 1: { halign: 'right' }, 2: { halign: 'right' } },
                margin: { left: margin, right: margin }
            });
            cursorY = (doc as any).lastAutoTable.finalY + 7;
        }

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(t('calculation'), margin, cursorY);
        cursorY += 7;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');

        if (totals.cowQuantity > 0) {
            const cowCalcText = `${t('cowMilk')}: ${totals.cowQuantity.toFixed(2)}L x Rs. ${customer.cowRate.toFixed(2)}/L`;
            doc.text(cowCalcText, margin, cursorY);
            doc.text(`Rs. ${totals.cowTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 6;
        }

        if (totals.buffaloQuantity > 0) {
            const buffaloCalcText = `${t('buffaloMilk')}: ${totals.buffaloQuantity.toFixed(2)}L x Rs. ${customer.buffaloRate.toFixed(2)}/L`;
            doc.text(buffaloCalcText, margin, cursorY);
            doc.text(`Rs. ${totals.buffaloTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 6;
        }

        if (totals.milkTotalAmount > 0) {
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('totalMilk')}:`, margin, cursorY);
            doc.text(`Rs. ${totals.milkTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 8;
        }

        const productEntriesForMonth = monthlyTimeline.filter(item => item.type === 'product').map(item => item.data);
        const paneerEntries = productEntriesForMonth.filter(e => e.productType === 'paneer');
        const gheeEntries = productEntriesForMonth.filter(e => e.productType === 'ghee');

        if (paneerEntries.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('paneer')}:`, margin, cursorY);
            cursorY += 5;
            doc.setFont('helvetica', 'normal');
            paneerEntries.forEach(entry => {
                const entryText = `${format(new Date(entry.date), 'dd MMM')} - ${entry.quantity.toFixed(2)}kg`;
                doc.text(entryText, margin, cursorY);
                doc.text(`Rs. ${entry.price.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
                cursorY += 5;
            });
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('paneer')} ${t('totalAmount')}:`, margin, cursorY);
            doc.text(`Rs. ${totals.paneerTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 8;
        }
        
        if (gheeEntries.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('ghee')}:`, margin, cursorY);
            cursorY += 5;
            doc.setFont('helvetica', 'normal');
            gheeEntries.forEach(entry => {
                const entryText = `${format(new Date(entry.date), 'dd MMM')} - ${entry.quantity.toFixed(2)}kg`;
                doc.text(entryText, margin, cursorY);
                doc.text(`Rs. ${entry.price.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
                cursorY += 5;
            });
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('ghee')} ${t('totalAmount')}:`, margin, cursorY);
            doc.text(`Rs. ${totals.gheeTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 8;
        }

        doc.setDrawColor(0);
        doc.setLineWidth(0.2);
        doc.line(margin, cursorY, pageWidth - margin, cursorY);
        cursorY += 6;
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${t('grandTotal')}:`, margin, cursorY);
        doc.text(`Rs. ${totals.grandTotal.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
    
        const blob = doc.output('blob');
        const filename = `${customer.name}_${format(selectedDate, 'LLLL_yyyy')}_bill.pdf`;
        return { blob, filename };
    };
    
    const handleViewClick = () => {
        const data = generatePdf();
        if (data) {
            const { blob } = data;
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');
            setTimeout(() => URL.revokeObjectURL(url), 100);
        }
    };

    const handleExportClick = () => {
        const data = generatePdf();
        if (data) {
            setPdfData(data);
            setIsActionSheetOpen(true);
        }
    };
    
    const handleDownload = () => {
        if (!pdfData) return;
        const { blob, filename } = pdfData;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsActionSheetOpen(false);
    };

    const handleShare = async () => {
        if (!pdfData || !isShareSupported) return;
    
        const { blob, filename } = pdfData;
        const file = new File([blob], filename, { type: "application/pdf" });
    
        try {
            await navigator.share({
                files: [file],
                title: customer ? `${customer.name} - ${format(selectedDate, 'LLLL yyyy')}` : t('monthlySummary'),
                text: t('monthlySummary'),
            });
        } catch (error) {
            console.error("Share failed:", error);
        } finally {
            setIsActionSheetOpen(false);
        }
    };

    if (!customer) {
        return (
          <div className="container mx-auto p-6 text-center">
            <p className="text-xl">{t('customers')} not found.</p>
            <Link href="/" className="mt-4 inline-block">
              <Button size="lg">{t('backToHome')}</Button>
            </Link>
          </div>
        );
    }

    return (
        <div className="container mx-auto p-4 sm:p-6">
            <Link href="/summary" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                <ChevronLeft className="w-5 h-5"/> {t('backToSummary')}
            </Link>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold">{customer.name}</h1>
                    <p className="text-lg sm:text-xl text-muted-foreground">{t('monthlySummary')}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 w-full sm:w-auto">
                    <Select value={getMonth(selectedDate).toString()} onValueChange={(m) => setSelectedDate(setMonth(selectedDate, parseInt(m)))}>
                        <SelectTrigger className="h-11 text-base">
                            <SelectValue placeholder={t('month')} />
                        </SelectTrigger>
                        <SelectContent>
                            {months.map(m => <SelectItem key={m.value} value={m.value.toString()} className="text-base">{m.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={getYear(selectedDate).toString()} onValueChange={(y) => setSelectedDate(setYear(selectedDate, parseInt(y)))}>
                        <SelectTrigger className="h-11 text-base">
                            <SelectValue placeholder={t('year')} />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map(y => <SelectItem key={y} value={y.toString()} className="text-base">{y}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <div className="col-span-2 grid grid-cols-2 gap-2">
                        <Button onClick={handleViewClick} variant="outline" className="h-11 text-base">
                            <Eye className="mr-2 h-4 w-4" />
                            {t('viewPDF')}
                        </Button>
                        <Button onClick={handleExportClick} variant="default" className="h-11 text-base bg-primary hover:bg-primary/90">
                            <FileDown className="mr-2 h-4 w-4" />
                            {t('exportPDF')}
                        </Button>
                    </div>
                </div>
            </div>

            <Card className="mb-6">
                <CardHeader className="p-4">
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <p className="text-base font-semibold text-foreground">{t('totalMilk')}</p>
                            <div className="text-right">
                                <p className="font-bold text-lg">{(totals.cowQuantity + totals.buffaloQuantity).toFixed(2)} L</p>
                                <p className="text-sm text-muted-foreground">Rs. {totals.milkTotalAmount.toFixed(2)}</p>
                            </div>
                        </div>
                        {totals.productsTotalAmount > 0 && (
                            <div className="flex justify-between items-center">
                                <p className="text-base font-semibold text-foreground">{t('products')}</p>
                                <div className="text-right">
                                    <p className="font-bold text-lg">{(totals.paneerQuantity + totals.gheeQuantity).toFixed(2)} kg</p>
                                    <p className="text-sm text-muted-foreground">Rs. {totals.productsTotalAmount.toFixed(2)}</p>
                                    <p className="text-xs text-muted-foreground capitalize">
                                        {[
                                            totals.paneerQuantity > 0 && t('paneer'),
                                            totals.gheeQuantity > 0 && t('ghee')
                                        ].filter(Boolean).join(' / ')}
                                    </p>
                                </div>
                            </div>
                        )}
                        <Separator />
                        <div className="flex justify-between items-center text-lg">
                            <p className="font-bold">{t('grandTotal')}</p>
                            <p className="font-bold text-xl">Rs. {totals.grandTotal.toFixed(2)}</p>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <Card>
                <CardHeader className="p-4">
                    <CardTitle>{t('dailyEntries')}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-4 sm:pt-0">
                    <div className="space-y-2 overflow-x-auto">
                        {monthlyTimeline.length > 0 ? (
                            <div className="min-w-full">
                                {monthlyTimeline.map(item => (
                                    item.type === 'milk' ? (
                                        <div key={item.data.id} className="flex items-center justify-between rounded-md border p-3 my-2">
                                            <div className="flex items-center gap-3">
                                                <Milk className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                    <p className="font-semibold">{format(new Date(item.data.date), 'dd/MM/yy')}</p>
                                                    <p className="font-bold text-lg">
                                                        Rs. {((item.data.cowQuantity || 0) * (item.data.cowRate || 0) + (item.data.buffaloQuantity || 0) * (item.data.buffaloRate || 0)).toFixed(2)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right flex items-center gap-1 sm:gap-2">
                                                <div className="flex flex-col items-end">
                                                    {(customer.milkTypes.includes('cow') && (item.data.cowQuantity ?? 0) > 0) && (
                                                        <div className="text-sm text-muted-foreground">{t('cow')}: <span className="font-bold text-base text-foreground">{(item.data.cowQuantity || 0).toFixed(2)} L</span></div>
                                                    )}
                                                    {(customer.milkTypes.includes('buffalo') && (item.data.buffaloQuantity ?? 0) > 0) && (
                                                        <div className="text-sm text-muted-foreground">{t('buffalo')}: <span className="font-bold text-base text-foreground">{(item.data.buffaloQuantity || 0).toFixed(2)} L</span></div>
                                                    )}
                                                    {(item.data.cowQuantity || 0) === 0 && (item.data.buffaloQuantity || 0) === 0 && (
                                                        <span className="text-xs font-normal text-muted-foreground">{t('noMilk')}</span>
                                                    )}
                                                </div>
                                                <Link href={`/daily-entry?date=${item.data.date}`}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={item.data.id} className="flex items-center justify-between rounded-md border border-dashed p-3 my-2 bg-blue-50/50">
                                            <div className="flex items-center gap-3">
                                                <Package className="h-5 w-5 text-blue-500" />
                                                <div>
                                                    <p className="font-semibold">{format(new Date(item.data.date), 'dd/MM/yy')}</p>
                                                    <p className="font-bold text-lg text-blue-600">Rs. {item.data.price.toFixed(2)}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold capitalize">{t(item.data.productType as ProductType)}</p>
                                                <p className="text-sm text-muted-foreground">{item.data.quantity.toFixed(2)} kg</p>
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <p>{t('noEntries')}</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Sheet open={isActionSheetOpen} onOpenChange={setIsActionSheetOpen}>
                <SheetContent side="bottom" className="rounded-t-lg">
                    <SheetHeader>
                        <SheetTitle className="text-center text-xl">{t('exportOptions')}</SheetTitle>
                    </SheetHeader>
                    <div className="grid gap-3 py-4">
                        <Button onClick={handleDownload} size="lg" className="w-full">
                            <Download className="mr-3 h-5 w-5" />
                            {t('downloadPDF')}
                        </Button>
                        {isShareSupported && (
                            <Button onClick={handleShare} size="lg" className="w-full">
                                <Share2 className="mr-3 h-5 w-5" />
                                {t('sharePDF')}
                            </Button>
                        )}
                        <Button variant="outline" size="lg" onClick={() => setIsActionSheetOpen(false)} className="w-full">
                            {t('cancel')}
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}

    