
"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ChevronLeft, Edit, FileDown, Download, Share2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, getMonth, getYear, setMonth, setYear, getDaysInMonth } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';


export default function SummaryPage() {
    const params = useParams();
    const id = params.id as string;
    const { getCustomerById, entries, t } = useAppContext();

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

    const { monthlyEntries, totals } = useMemo(() => {
        if (!customer) return { monthlyEntries: [], totals: { cowQuantity: 0, buffaloQuantity: 0, totalAmount: 0, cowTotalAmount: 0, buffaloTotalAmount: 0 }};

        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);

        const filteredEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.customerId === id && getYear(entryDate) === year && getMonth(entryDate) === month;
        });

        const sortedEntries = filteredEntries.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        const calculatedTotals = sortedEntries.reduce((acc, entry) => {
            const cowQty = (customer.milkTypes.includes('cow') ? entry.cowQuantity : 0) || 0;
            const buffaloQty = (customer.milkTypes.includes('buffalo') ? entry.buffaloQuantity : 0) || 0;
            
            acc.cowQuantity += cowQty;
            acc.buffaloQuantity += buffaloQty;
            acc.cowTotalAmount += cowQty * (entry.cowRate || 0);
            acc.buffaloTotalAmount += buffaloQty * (entry.buffaloRate || 0);
            return acc;
        }, { cowQuantity: 0, buffaloQuantity: 0, cowTotalAmount: 0, buffaloTotalAmount: 0 });
        
        const totalAmount = calculatedTotals.cowTotalAmount + calculatedTotals.buffaloTotalAmount;

        return { monthlyEntries: sortedEntries, totals: { ...calculatedTotals, totalAmount } };
    }, [entries, id, selectedDate, customer]);
    
    const [currentMonthName, setCurrentMonthName] = useState('');
    useEffect(() => {
        setCurrentMonthName(format(selectedDate, 'LLLL yyyy'));
    }, [selectedDate, t]);

    const handleYearSelect = (year: string) => {
        setSelectedDate(setYear(selectedDate, parseInt(year)));
    }

    const handleMonthSelect = (month: string) => {
        setSelectedDate(setMonth(selectedDate, parseInt(month)));
    }
    
    const years = useMemo(() => Array.from(new Set(entries.map(e => getYear(new Date(e.date))))).sort((a, b) => b - a), [entries]);
    const months = useMemo(() => Array.from({length: 12}, (_, i) => ({value: i, name: format(new Date(2000, i), 'LLLL')})), []);

    const generatePdf = () => {
        if (!customer) return null;
    
        const doc = new jsPDF({ unit: 'mm', format: [80, 297] }); // Receipt-style width
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 5;
        let cursorY = 10;
    
        // Header
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(t('milkBill'), pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 1;
        doc.setDrawColor(255, 229, 153); // Pastel yellow
        doc.setLineWidth(0.5);
        const billTitleWidth = doc.getTextWidth(t('milkBill'));
        doc.line((pageWidth - billTitleWidth) / 2, cursorY, (pageWidth + billTitleWidth) / 2, cursorY);
        cursorY += 8;
    
        // Customer Info
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`${t('customerName')}: ${customer.name}`, margin, cursorY);
        cursorY += 5;
        doc.text(`${t('month')}: ${format(selectedDate, 'LLLL yyyy')}`, margin, cursorY);
        cursorY += 7;
    
        // Table
        const daysInMonth = getDaysInMonth(selectedDate);
        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);
    
        const tableBody = Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const currentDate = new Date(year, month, day);
            const dateString = format(currentDate, 'yyyy-MM-dd');
            const entry = monthlyEntries.find(e => e.date === dateString);
            const dailyTotal = entry ? ((entry.cowQuantity || 0) * (entry.cowRate || 0)) + ((entry.buffaloQuantity || 0) * (entry.buffaloRate || 0)) : 0;
            
            return [
                format(currentDate, 'dd MMM'),
                (entry?.cowQuantity && entry.cowQuantity > 0) ? entry.cowQuantity.toFixed(2) : '-',
                (entry?.buffaloQuantity && entry.buffaloQuantity > 0) ? entry.buffaloQuantity.toFixed(2) : '-',
                (dailyTotal > 0) ? `Rs. ${dailyTotal.toFixed(2)}` : '-'
            ];
        });
    
        autoTable(doc, {
            head: [[t('date'), `${t('cow')} (L)`, `${t('buffalo')} (L)`, `Amount (Rs.)`]],
            body: tableBody,
            startY: cursorY,
            theme: 'grid',
            styles: { fontSize: 8, cellPadding: 1.5, overflow: 'linebreak' },
            headStyles: { fillColor: '#fafafa', textColor: '#000', fontStyle: 'bold', halign: 'center' },
            columnStyles: {
                0: { halign: 'left' },
                1: { halign: 'right' },
                2: { halign: 'right' },
                3: { halign: 'right' },
            },
            margin: { left: margin, right: margin }
        });
    
        cursorY = (doc as any).lastAutoTable.finalY + 7;
        
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
    
        // Totals Section
        if (totals.cowQuantity > 0) {
            doc.text(`${t('totalCowMilk')}:`, margin, cursorY);
            doc.text(`${totals.cowQuantity.toFixed(2)} L`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 5;
        }
        if (totals.buffaloQuantity > 0) {
            doc.text(`${t('totalBuffaloMilk')}:`, margin, cursorY);
            doc.text(`${totals.buffaloQuantity.toFixed(2)} L`, pageWidth - margin, cursorY, { align: 'right' });
            cursorY += 5;
        }
        
        if (totals.cowQuantity > 0 || totals.buffaloQuantity > 0) {
            cursorY += 3; // Extra space before calculation
        }
        
        // Calculation Section
        const avgCowRate = totals.cowQuantity > 0 ? totals.cowTotalAmount / totals.cowQuantity : (customer.cowRate || 0);
        const avgBuffaloRate = totals.buffaloQuantity > 0 ? totals.buffaloTotalAmount / totals.buffaloQuantity : (customer.buffaloRate || 0);
        
        doc.setFont('helvetica', 'normal');
        
        if (totals.cowQuantity > 0) {
            doc.setFontSize(8);
            doc.setTextColor(80);
            doc.text(`${t('cowMilk')}: ${totals.cowQuantity.toFixed(2)} L × Rs. ${avgCowRate.toFixed(2)} = Rs. ${totals.cowTotalAmount.toFixed(2)}`, margin, cursorY);
            cursorY += 5;
            doc.setTextColor(0);
        }
    
        if (totals.buffaloQuantity > 0) {
            doc.setFontSize(8);
            doc.setTextColor(80);
            doc.text(`${t('buffaloMilk')}: ${totals.buffaloQuantity.toFixed(2)} L × Rs. ${avgBuffaloRate.toFixed(2)} = Rs. ${totals.buffaloTotalAmount.toFixed(2)}`, margin, cursorY);
            cursorY += 5;
            doc.setTextColor(0);
        }
        
        cursorY += 2;
        doc.setDrawColor(0);
        doc.setLineWidth(0.2);
        doc.line(margin, cursorY, pageWidth - margin, cursorY); // Separator line
        cursorY += 6;
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${t('grandTotal')}:`, margin, cursorY);
        doc.text(`Rs. ${totals.totalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
    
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
                    <Select value={getMonth(selectedDate).toString()} onValueChange={handleMonthSelect}>
                        <SelectTrigger className="h-11 text-base">
                            <SelectValue placeholder={t('month')} />
                        </SelectTrigger>
                        <SelectContent>
                            {months.map(m => <SelectItem key={m.value} value={m.value.toString()} className="text-base">{m.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select value={getYear(selectedDate).toString()} onValueChange={handleYearSelect}>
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
                    <div className="space-y-3">
                        {(customer.milkTypes || []).includes('cow') && (
                            <div className="flex justify-between items-baseline">
                                <div>
                                    <p className="text-base font-semibold text-foreground">{t('totalCowMilk')}</p>
                                    <p className="text-sm text-muted-foreground">Rs. {totals.cowTotalAmount.toFixed(2)}</p>
                                </div>
                                <p className="font-bold text-lg">{totals.cowQuantity.toFixed(2)} L</p>
                            </div>
                        )}
                        {(customer.milkTypes || []).includes('buffalo') && (
                            <div className="flex justify-between items-baseline">
                                <div>
                                    <p className="text-base font-semibold text-foreground">{t('totalBuffaloMilk')}</p>
                                    <p className="text-sm text-muted-foreground">Rs. {totals.buffaloTotalAmount.toFixed(2)}</p>
                                </div>
                                <p className="font-bold text-lg">{totals.buffaloQuantity.toFixed(2)} L</p>
                            </div>
                        )}
                        <Separator />
                        <div className="flex justify-between items-center text-lg">
                            <p className="font-bold">{t('totalAmount')}</p>
                            <p className="font-bold text-xl">Rs. {totals.totalAmount.toFixed(2)}</p>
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
                        {monthlyEntries.length > 0 ? (
                            <div className="min-w-full">
                                {monthlyEntries.map(entry => (
                                <div key={entry.id} className="flex items-center justify-between rounded-md border p-3 my-2">
                                    <div className="space-y-1">
                                        <p className="font-semibold">{format(new Date(entry.date), 'dd/MM/yy')}</p>
                                        <p className="font-bold text-lg">
                                            Rs. {((entry.cowQuantity || 0) * (entry.cowRate || 0) + (entry.buffaloQuantity || 0) * (entry.buffaloRate || 0)).toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="text-right flex items-center gap-1 sm:gap-2">
                                        <div className="flex flex-col items-end">
                                            {(customer.milkTypes || []).includes('cow') && (entry.cowQuantity ?? 0) > 0 && (
                                                <div className="text-sm text-muted-foreground">{t('cow')}: <span className="font-bold text-base text-foreground">{(entry.cowQuantity || 0).toFixed(2)} L</span></div>
                                            )}
                                            {(customer.milkTypes || []).includes('buffalo') && (entry.buffaloQuantity ?? 0) > 0 && (
                                                <div className="text-sm text-muted-foreground">{t('buffalo')}: <span className="font-bold text-base text-foreground">{(entry.buffaloQuantity || 0).toFixed(2)} L</span></div>
                                            )}
                                            {(entry.cowQuantity || 0) === 0 && (entry.buffaloQuantity || 0) === 0 && (
                                                <span className="text-xs font-normal text-muted-foreground">{t('noMilk')}</span>
                                            )}
                                        </div>
                                        <Link href={`/daily-entry?date=${entry.date}`}>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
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
    

    
