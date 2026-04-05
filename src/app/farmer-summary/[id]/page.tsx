
"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { ChevronLeft, Edit, FileDown, Download, Share2, Eye, Plus, Wallet, Trash2, Milk } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, getMonth, getYear, setMonth, setYear, getDaysInMonth } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FarmerPaymentDialog } from "@/components/FarmerPaymentDialog";
import { FarmerPayment } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function FarmerSummaryPage() {
    const params = useParams();
    const id = params.id as string;
    const { getFarmerById, farmerEntries, farmerPayments, deleteFarmerPayment, t } = useAppContext();

    const farmer = getFarmerById(id);
    
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isActionSheetOpen, setIsActionSheetOpen] = useState(false);
    const [pdfData, setPdfData] = useState<{ blob: Blob, filename: string } | null>(null);
    const [isShareSupported, setIsShareSupported] = useState(false);
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState<FarmerPayment | null>(null);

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
        if (!farmer) return { monthlyTimeline: [], totals: { cowQuantity: 0, buffaloQuantity: 0, milkTotalAmount: 0, cowTotalAmount: 0, buffaloTotalAmount: 0, paymentTotalAmount: 0, finalPayableAmount: 0 }};

        const year = getYear(selectedDate);
        const month = getMonth(selectedDate);

        const monthlyMilkEntries = farmerEntries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entry.farmerId === id && getYear(entryDate) === year && getMonth(entryDate) === month;
        });

        const monthlyPayments = farmerPayments.filter(payment => {
            const paymentDate = new Date(payment.date);
            return payment.farmerId === id && getYear(paymentDate) === year && getMonth(paymentDate) === month;
        });

        const milkTotals = monthlyMilkEntries.reduce((acc, entry) => {
            const cowQty = (farmer.milkTypes.includes('cow') ? entry.cowQuantity : 0) || 0;
            const buffaloQty = (farmer.milkTypes.includes('buffalo') ? entry.buffaloQuantity : 0) || 0;
            
            acc.cowQuantity += cowQty;
            acc.buffaloQuantity += buffaloQty;
            acc.cowTotalAmount += cowQty * (entry.cowRate || 0);
            acc.buffaloTotalAmount += buffaloQty * (entry.buffaloRate || 0);
            return acc;
        }, { cowQuantity: 0, buffaloQuantity: 0, cowTotalAmount: 0, buffaloTotalAmount: 0 });
        
        const milkTotalAmount = milkTotals.cowTotalAmount + milkTotals.buffaloTotalAmount;
        const paymentTotalAmount = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
        const finalPayableAmount = milkTotalAmount - paymentTotalAmount;

        const timeline = [
            ...monthlyMilkEntries.map(e => ({ type: 'milk', data: e, date: e.date })),
            ...monthlyPayments.map(p => ({ type: 'payment', data: p, date: p.date })),
        ].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return { 
            monthlyTimeline: timeline, 
            totals: { ...milkTotals, milkTotalAmount, paymentTotalAmount, finalPayableAmount } 
        };
    }, [farmerEntries, farmerPayments, id, selectedDate, farmer]);

    const handleAddPayment = () => {
        setSelectedPayment(null);
        setPaymentDialogOpen(true);
    };

    const handleEditPayment = (payment: FarmerPayment) => {
        setSelectedPayment(payment);
        setPaymentDialogOpen(true);
    };

    const years = useMemo(() => Array.from(new Set([...farmerEntries, ...farmerPayments].map(e => getYear(new Date(e.date))))).sort((a, b) => b - a), [farmerEntries, farmerPayments]);
    const months = useMemo(() => Array.from({length: 12}, (_, i) => ({value: i, name: format(new Date(2000, i), 'LLLL')})), []);

    const generatePdf = () => {
        if (!farmer) return null;
    
        const doc = new jsPDF({ unit: 'mm', format: [80, 297] });
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 5;
        let cursorY = 10;
    
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(t('milkPurchaseBill'), pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 1;
        doc.setDrawColor(255, 229, 153);
        doc.setLineWidth(0.5);
        const billTitleWidth = doc.getTextWidth(t('milkPurchaseBill'));
        doc.line((pageWidth - billTitleWidth) / 2, cursorY, (pageWidth + billTitleWidth) / 2, cursorY);
        cursorY += 8;
    
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`${t('farmerName')}: ${farmer.name}`, margin, cursorY);
        cursorY += 5;
        doc.text(`${t('month')}: ${format(selectedDate, 'LLLL yyyy')}`, margin, cursorY);
        cursorY += 7;
    
        const monthlyMilkEntries = monthlyTimeline.filter(item => item.type === 'milk').map(item => item.data);
        const tableBody = monthlyMilkEntries.map(entry => {
            const dailyTotal = ((entry.cowQuantity || 0) * (entry.cowRate || 0)) + ((entry.buffaloQuantity || 0) * (entry.buffaloRate || 0));
            return [
                format(new Date(entry.date), 'dd MMM'),
                (entry?.cowQuantity && entry.cowQuantity > 0) ? entry.cowQuantity.toFixed(2) : '-',
                (entry?.buffaloQuantity && entry.buffaloQuantity > 0) ? entry.buffaloQuantity.toFixed(2) : '-',
                (dailyTotal > 0) ? `Rs. ${dailyTotal.toFixed(2)}` : '-'
            ];
        });
    
        if(tableBody.length > 0) {
            autoTable(doc, {
                head: [[t('date'), `${t('cow')} (L)`, `${t('buffalo')} (L)`, `Amount (Rs.)`]],
                body: tableBody,
                startY: cursorY,
                theme: 'grid',
                styles: { fontSize: 8, cellPadding: 1.5, overflow: 'linebreak' },
                headStyles: { fillColor: '#fafafa', textColor: '#000', fontStyle: 'bold', halign: 'center' },
                columnStyles: { 0: { halign: 'left' }, 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
                margin: { left: margin, right: margin }
            });
            cursorY = (doc as any).lastAutoTable.finalY + 7;
        } else {
            doc.text(t('noEntries'), pageWidth / 2, cursorY, { align: 'center' });
            cursorY += 10;
        }
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(`${t('totalCowMilkPurchase')}:`, margin, cursorY);
        doc.text(`${totals.cowQuantity.toFixed(2)} L`, pageWidth - margin, cursorY, { align: 'right' });
        cursorY += 6;
        doc.text(`${t('totalBuffaloMilkPurchase')}:`, margin, cursorY);
        doc.text(`${totals.buffaloQuantity.toFixed(2)} L`, pageWidth - margin, cursorY, { align: 'right' });
        cursorY += 6;
        doc.text(`${t('totalAmount')}:`, margin, cursorY);
        doc.text(`Rs. ${totals.milkTotalAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
        cursorY += 8;

        const monthlyPayments = monthlyTimeline.filter(item => item.type === 'payment').map(item => item.data);
        if (monthlyPayments.length > 0) {
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(`${t('payments')}:`, margin, cursorY);
            cursorY += 6;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            monthlyPayments.forEach(payment => {
                doc.text(`${format(new Date(payment.date), 'dd MMM')}: ${payment.note || t('advancePaid')}`, margin, cursorY);
                doc.text(`- Rs. ${payment.amount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
                cursorY += 5;
            });
            cursorY += 3;
        }

        doc.setDrawColor(0);
        doc.setLineWidth(0.2);
        doc.line(margin, cursorY, pageWidth - margin, cursorY);
        cursorY += 6;
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(`${t('finalPayableAmount')}:`, margin, cursorY);
        doc.text(`Rs. ${totals.finalPayableAmount.toFixed(2)}`, pageWidth - margin, cursorY, { align: 'right' });
    
        const blob = doc.output('blob');
        const filename = `${farmer.name}_${format(selectedDate, 'LLLL_yyyy')}_purchase_bill.pdf`;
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
                title: farmer ? `${farmer.name} - ${format(selectedDate, 'LLLL yyyy')}` : t('purchaseSummary'),
                text: t('purchaseSummary'),
            });
        } catch (error) {
            console.error("Share failed:", error);
        } finally {
            setIsActionSheetOpen(false);
        }
    };

    if (!farmer) {
        return (
          <div className="container mx-auto p-6 text-center">
            <p className="text-xl">{t('farmers')} not found.</p>
            <Link href="/" className="mt-4 inline-block">
              <Button size="lg">{t('backToHome')}</Button>
            </Link>
          </div>
        );
    }

    return (
        <>
            <div className="container mx-auto p-4 sm:p-6">
                <Link href="/farmer-summary" className="text-base text-muted-foreground hover:text-primary flex items-center gap-2 mb-2">
                    <ChevronLeft className="w-5 h-5"/> {t('backToFarmerSummary')}
                </Link>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold">{farmer.name}</h1>
                        <p className="text-lg sm:text-xl text-muted-foreground">{t('purchaseSummary')}</p>
                    </div>
                    <div className="w-full sm:w-auto space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                            <Select value={getMonth(selectedDate).toString()} onValueChange={(m) => setSelectedDate(setMonth(selectedDate, parseInt(m)))}>
                                <SelectTrigger className="h-11 text-base"><SelectValue placeholder={t('month')} /></SelectTrigger>
                                <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value.toString()} className="text-base">{m.name}</SelectItem>)}</SelectContent>
                            </Select>
                            <Select value={getYear(selectedDate).toString()} onValueChange={(y) => setSelectedDate(setYear(selectedDate, parseInt(y)))}>
                                <SelectTrigger className="h-11 text-base"><SelectValue placeholder={t('year')} /></SelectTrigger>
                                <SelectContent>{years.map(y => <SelectItem key={y} value={y.toString()} className="text-base">{y}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <Button onClick={handleAddPayment} variant="outline" className="w-full h-11 text-base"><Plus className="mr-2 h-4 w-4" />{t('addPayment')}</Button>
                         <div className="grid grid-cols-2 gap-2">
                            <Button onClick={handleViewClick} variant="outline" className="h-11 text-base"><Eye className="mr-2 h-4 w-4" />{t('viewPDF')}</Button>
                            <Button onClick={handleExportClick} variant="default" className="h-11 text-base bg-primary hover:bg-primary/90"><FileDown className="mr-2 h-4 w-4" />{t('exportPDF')}</Button>
                        </div>
                    </div>
                </div>

                <Card className="mb-6">
                    <CardHeader className="p-4">
                        <div className="space-y-4">
                             <div className="flex justify-between items-baseline">
                                <p className="text-base font-semibold text-foreground">{t('totalAmount')}</p>
                                <p className="font-bold text-lg">Rs. {totals.milkTotalAmount.toFixed(2)}</p>
                            </div>
                             <div className="flex justify-between items-baseline">
                                <p className="text-base font-semibold text-foreground">{t('totalPayments')}</p>
                                <p className="font-bold text-lg text-red-500">- Rs. {totals.paymentTotalAmount.toFixed(2)}</p>
                            </div>
                            <Separator />
                            <div className="flex justify-between items-center text-lg">
                                <p className="font-bold">{t('finalPayableAmount')}</p>
                                <p className="font-bold text-xl">Rs. {totals.finalPayableAmount.toFixed(2)}</p>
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
                                                    {(farmer.milkTypes.includes('cow') && (item.data.cowQuantity ?? 0) > 0) && (
                                                        <div className="text-sm text-muted-foreground">{t('cow')}: <span className="font-bold text-base text-foreground">{(item.data.cowQuantity || 0).toFixed(2)} L</span></div>
                                                    )}
                                                    {(farmer.milkTypes.includes('buffalo') && (item.data.buffaloQuantity ?? 0) > 0) && (
                                                        <div className="text-sm text-muted-foreground">{t('buffalo')}: <span className="font-bold text-base text-foreground">{(item.data.buffaloQuantity || 0).toFixed(2)} L</span></div>
                                                    )}
                                                    {(item.data.cowQuantity || 0) === 0 && (item.data.buffaloQuantity || 0) === 0 && (
                                                        <span className="text-xs font-normal text-muted-foreground">{t('noMilk')}</span>
                                                    )}
                                                </div>
                                                <Link href={`/daily-entry?date=${item.data.date}`}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={item.data.id} className="flex items-center justify-between rounded-md border border-dashed p-3 my-2 bg-red-50/50">
                                            <div className="flex items-center gap-3">
                                                <Wallet className="h-5 w-5 text-red-500" />
                                                <div>
                                                    <p className="font-semibold">{format(new Date(item.data.date), 'dd/MM/yy')}</p>
                                                    <p className="font-bold text-lg text-red-600">- Rs. {item.data.amount.toFixed(2)}</p>
                                                    {item.data.note && <p className="text-xs text-muted-foreground">{item.data.note}</p>}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 sm:gap-2">
                                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditPayment(item.data)}><Edit className="h-4 w-4" /></Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>{t('areYouSure')}</AlertDialogTitle>
                                                            <AlertDialogDescription>{t('deletePaymentConfirmation')}</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => deleteFarmerPayment(item.data.id)} className="bg-destructive hover:bg-destructive/90">{t('delete')}</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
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
                        <SheetHeader><SheetTitle className="text-center text-xl">{t('exportOptions')}</SheetTitle></SheetHeader>
                        <div className="grid gap-3 py-4">
                            <Button onClick={handleDownload} size="lg" className="w-full"><Download className="mr-3 h-5 w-5" />{t('downloadPDF')}</Button>
                            {isShareSupported && (<Button onClick={handleShare} size="lg" className="w-full"><Share2 className="mr-3 h-5 w-5" />{t('sharePDF')}</Button>)}
                            <Button variant="outline" size="lg" onClick={() => setIsActionSheetOpen(false)} className="w-full">{t('cancel')}</Button>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
            <FarmerPaymentDialog
                open={paymentDialogOpen}
                onOpenChange={setPaymentDialogOpen}
                payment={selectedPayment}
                farmerId={id}
            />
        </>
    );
}
